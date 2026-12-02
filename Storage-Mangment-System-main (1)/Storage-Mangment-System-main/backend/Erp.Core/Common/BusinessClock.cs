namespace Erp.Core.Common;

public sealed class BusinessClock(TimeProvider timeProvider)
{
    private static readonly TimeZoneInfo AmmanZone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Amman");

    public DateTime UtcNow => timeProvider.GetUtcNow().UtcDateTime;

    public DateTimeOffset AmmanNow => TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), AmmanZone);

    public DateOnly TodayBusinessDate => DateOnly.FromDateTime(AmmanNow.DateTime);

    public static DateOnly ToBusinessDate(DateTime utcDateTime)
    {
        var normalizedUtc = NormalizeToUtc(utcDateTime);
        var ammanTime = TimeZoneInfo.ConvertTimeFromUtc(normalizedUtc, AmmanZone);
        return DateOnly.FromDateTime(ammanTime);
    }

    public bool IsWithinBackEntryWindow(DateTime eventUtc, int windowHours = 24)
    {
        if (windowHours <= 0)
        {
            return false;
        }

        var normalizedEventUtc = NormalizeToUtc(eventUtc);
        var age = UtcNow - normalizedEventUtc;
        return age >= TimeSpan.Zero && age <= TimeSpan.FromHours(windowHours);
    }

    private static DateTime NormalizeToUtc(DateTime dateTime)
    {
        return dateTime.Kind switch
        {
            DateTimeKind.Utc => dateTime,
            DateTimeKind.Local => dateTime.ToUniversalTime(),
            _ => DateTime.SpecifyKind(dateTime, DateTimeKind.Utc)
        };
    }
}
