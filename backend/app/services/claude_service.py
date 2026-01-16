from typing import List, Optional
import json
from anthropic import Anthropic

from app.config import get_settings
from app.models.comment import CommentCategory

settings = get_settings()


class ClaudeService:
    def __init__(self):
        self.client = Anthropic(api_key=settings.anthropic_api_key)
        self.model = "claude-sonnet-4-20250514"

    async def analyze_comments(
        self,
        comments: List[dict],
        video_title: str,
        video_description: Optional[str],
        filter_criteria: str,
    ) -> List[dict]:
        """
        Analyze comments using Claude API and return deletion scores.

        Args:
            comments: List of comment dicts with 'id' and 'content'
            video_title: Title of the video
            video_description: Description of the video (optional)
            filter_criteria: User-defined criteria for what constitutes a bad comment

        Returns:
            List of analysis results with deletion_score, reason, and category
        """
        if not comments:
            return []

        # Build the prompt
        system_prompt = """당신은 유튜브 댓글 분석 전문가입니다.
주어진 영상의 맥락과 크리에이터가 정의한 악성댓글 기준을 바탕으로 각 댓글의 삭제 필요도를 평가합니다.

평가 기준:
1. 삭제 필요도 점수 (0-100): 높을수록 삭제가 필요함
   - 90-100: 명백한 악성댓글, 즉시 삭제 권장
   - 70-89: 삭제 검토 필요, 보류 처리 권장
   - 0-69: 유지해도 무방함

2. 카테고리 분류:
   - hate: 혐오, 욕설, 인신공격
   - spam: 스팸, 광고, 홍보성 댓글
   - irrelevant: 영상과 무관한 내용
   - safe: 정상 댓글

결과는 반드시 JSON 배열 형식으로만 응답하세요. 다른 텍스트 없이 JSON만 출력하세요."""

        comments_text = "\n".join([
            f"[{c['id']}] {c['content']}" for c in comments
        ])

        user_prompt = f"""영상 정보:
- 제목: {video_title}
- 설명: {video_description or '없음'}

크리에이터가 정의한 악성댓글 기준:
{filter_criteria}

분석할 댓글 목록:
{comments_text}

위 댓글들을 분석하여 다음 JSON 형식으로 응답하세요:
[
  {{
    "comment_id": "댓글ID",
    "deletion_score": 0-100 사이의 숫자,
    "reason": "삭제/유지 판단 이유 (한국어, 간단명료하게)",
    "category": "hate|spam|irrelevant|safe"
  }}
]"""

        try:
            response = self.client.messages.create(
                model=self.model,
                max_tokens=4096,
                system=system_prompt,
                messages=[{"role": "user", "content": user_prompt}],
            )

            # Parse the response
            response_text = response.content[0].text.strip()

            # Try to extract JSON from the response
            if response_text.startswith("```"):
                # Remove markdown code blocks if present
                response_text = response_text.split("```")[1]
                if response_text.startswith("json"):
                    response_text = response_text[4:]
                response_text = response_text.strip()

            results = json.loads(response_text)

            # Validate and normalize results
            normalized_results = []
            for result in results:
                normalized_results.append({
                    "comment_id": result["comment_id"],
                    "deletion_score": max(0, min(100, int(result["deletion_score"]))),
                    "reason": result["reason"],
                    "category": result.get("category", "safe"),
                })

            return normalized_results

        except json.JSONDecodeError as e:
            print(f"JSON parsing error: {e}")
            print(f"Response text: {response_text}")
            # Return empty scores on parse error
            return [
                {
                    "comment_id": c["id"],
                    "deletion_score": 0,
                    "reason": "분석 실패",
                    "category": "safe",
                }
                for c in comments
            ]
        except Exception as e:
            print(f"Claude API error: {e}")
            raise

    def estimate_tokens(self, comments: List[dict], filter_criteria: str) -> int:
        """
        Estimate token usage for a batch of comments.
        Used for credit calculation.
        """
        # Rough estimation: ~4 characters per token for Korean text
        total_chars = len(filter_criteria)
        for comment in comments:
            total_chars += len(comment.get("content", ""))

        # Add overhead for prompts and response
        estimated_tokens = (total_chars // 4) + 500

        return estimated_tokens

    def calculate_credits(self, comments: List[dict], filter_criteria: str) -> int:
        """
        Calculate credits needed for analyzing comments.
        1 credit = roughly 1 token (simplified)
        """
        return self.estimate_tokens(comments, filter_criteria)
