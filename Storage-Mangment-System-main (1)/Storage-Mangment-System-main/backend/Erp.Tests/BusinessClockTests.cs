using Erp.Core.Common;

namespace Erp.Tests;

public sealed class BusinessClockTests
{
    [Fact]
    public void TodayBusinessDate_ConvertsUtcToAsiaAmmanCorrectly()
    {
        // Asia/Amman is permanently UTC+3
        var beforeAmmanMidnight = new FakeTimeProvider(new DateTimeOffset(2026, 11, 30, 20, 59, 59, TimeSpan.Zero));
        var afterAmmanMidnight = new FakeTimeProvider(new DateTimeOffset(2026, 11, 30, 21, 30, 0, TimeSpan.Zero));

        var clockBefore = new BusinessClock(beforeAmmanMidnight);
        var clockAfter = new BusinessClock(afterAmmanMidnight);

        Assert.Equal(new DateOnly(2026, 11, 30), clockBefore.TodayBusinessDate);
        Assert.Equal(new DateOnly(2026, 12, 1), clockAfter.TodayBusinessDate);
    }

    [Fact]
    public void ToBusinessDate_TreatsUnspecifiedKindAsUtcAndConvertsToAmman()
    {
        var unspecifiedUtc = new DateTime(2026, 11, 30, 21, 0, 0, DateTimeKind.Unspecified);

        var businessDate = BusinessClock.ToBusinessDate(unspecifiedUtc);

        Assert.Equal(new DateOnly(2026, 12, 1), businessDate);
    }

    [Fact]
    public void IsWithinBackEntryWindow_EnforcesExact24HourBoundaries()
    {
        var nowUtc = new DateTimeOffset(2026, 11, 30, 12, 0, 0, TimeSpan.Zero);
        var clock = new BusinessClock(new FakeTimeProvider(nowUtc));

        var withinWindow = nowUtc.UtcDateTime.AddHours(-23).AddMinutes(-59).AddSeconds(-59);
        var exactBoundary = nowUtc.UtcDateTime.AddHours(-24);
        var expiredByOneSecond = nowUtc.UtcDateTime.AddHours(-24).AddSeconds(-1);
        var futureEvent = nowUtc.UtcDateTime.AddSeconds(1);

        Assert.True(clock.IsWithinBackEntryWindow(withinWindow));
        Assert.True(clock.IsWithinBackEntryWindow(exactBoundary));
        Assert.False(clock.IsWithinBackEntryWindow(expiredByOneSecond));
        Assert.False(clock.IsWithinBackEntryWindow(futureEvent));
    }

    [Fact]
    public void IsWithinBackEntryWindow_SupportsCustomWindowHours()
    {
        var nowUtc = new DateTimeOffset(2026, 11, 30, 12, 0, 0, TimeSpan.Zero);
        var clock = new BusinessClock(new FakeTimeProvider(nowUtc));
        var event30HoursAgo = nowUtc.UtcDateTime.AddHours(-30);

        Assert.False(clock.IsWithinBackEntryWindow(event30HoursAgo, windowHours: 24));
        Assert.True(clock.IsWithinBackEntryWindow(event30HoursAgo, windowHours: 48));
    }

    private sealed class FakeTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
    }
}
