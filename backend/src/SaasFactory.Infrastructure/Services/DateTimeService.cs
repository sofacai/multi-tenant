using SaasFactory.Application.Common.Interfaces;

namespace SaasFactory.Infrastructure.Services;

public class DateTimeService : IDateTimeService
{
    public DateTime UtcNow => DateTime.UtcNow;
}
