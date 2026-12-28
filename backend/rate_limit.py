import time
from collections import deque
from threading import Lock
from typing import Callable, Deque

MINUTE = 60
DAY = 24 * 60 * MINUTE


class RateLimitError(Exception):
    pass


class RateLimiter:
    def __init__(self, per_minute: int = 10, per_day: int = 100, clock: Callable[[], float] = time.monotonic):
        self._per_minute = per_minute
        self._per_day = per_day
        self._clock = clock
        self._hits: Deque[float] = deque()
        self._lock = Lock()

    def hit(self) -> None:
        with self._lock:
            now = self._clock()
            while self._hits and now - self._hits[0] >= DAY:
                self._hits.popleft()
            if len(self._hits) >= self._per_day:
                raise RateLimitError("This demo has reached its message limit for today. Try again tomorrow.")
            if sum(now - hit < MINUTE for hit in self._hits) >= self._per_minute:
                raise RateLimitError("This demo is getting a lot of messages. Wait a minute, then try again.")
            self._hits.append(now)
