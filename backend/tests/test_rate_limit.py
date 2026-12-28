import pytest

from backend.rate_limit import DAY, MINUTE, RateLimiter, RateLimitError


class Clock:
    now = 0

    def __call__(self):
        return self.now


def test_minute_limit_resets():
    clock = Clock()
    limiter = RateLimiter(per_minute=2, per_day=10, clock=clock)
    limiter.hit()
    limiter.hit()
    with pytest.raises(RateLimitError, match="Wait a minute"):
        limiter.hit()
    clock.now = MINUTE
    limiter.hit()


def test_daily_limit_resets():
    clock = Clock()
    limiter = RateLimiter(per_minute=5, per_day=2, clock=clock)
    limiter.hit()
    limiter.hit()
    clock.now = MINUTE
    with pytest.raises(RateLimitError, match="tomorrow"):
        limiter.hit()
    clock.now = DAY
    limiter.hit()
