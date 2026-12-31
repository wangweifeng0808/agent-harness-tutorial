import asyncio


class SharedState:
    """多个 Agent 共享的任务状态。

    原文的目录里列了 shared_state.py，但没有给实现。这里补一个最小版本：
    一个带 asyncio 锁的字典 + 按 key 等待的事件。

    为什么需要锁：asyncio.gather 并行跑多个 Agent 时，如果它们同时
    读-改-写同一个 key（比如「已完成任务数」），会互相覆盖。
    """

    def __init__(self):
        self._data = {}
        self._lock = asyncio.Lock()
        self._events = {}

    async def set(self, key, value):
        async with self._lock:
            self._data[key] = value

            event = self._events.get(key)
            if event:
                event.set()

    async def get(self, key, default=None):
        async with self._lock:
            return self._data.get(key, default)

    async def update(self, key, func, default=None):
        """原子读-改-写：func 收到旧值，返回新值。"""
        async with self._lock:
            old = self._data.get(key, default)
            self._data[key] = func(old)
            return self._data[key]

    async def wait_for(self, key, timeout=None):
        """等某个 key 被 set 过一次。"""
        async with self._lock:
            if key in self._data:
                return self._data[key]

            event = self._events.setdefault(key, asyncio.Event())

        if timeout is None:
            await event.wait()
        else:
            await asyncio.wait_for(event.wait(), timeout)

        return await self.get(key)

    def snapshot(self):
        """只读快照，给日志和调试用。"""
        return dict(self._data)
