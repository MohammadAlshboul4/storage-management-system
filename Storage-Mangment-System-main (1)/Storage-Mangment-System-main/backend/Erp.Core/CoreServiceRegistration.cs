using Erp.Core.Common;
using Erp.Core.Data;
using Erp.Core.Data.Seed;
using Erp.Core.Features.Settings;
using Erp.Core.Features.Units;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Erp.Core;

public static class CoreServiceRegistration
{
    public static IServiceCollection AddCore(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddSingleton<BusinessClock>();

        services.AddDbContext<AppDbContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("Default")));

        services.AddScoped<DefaultDataSeeder>();
        services.AddScoped<GetBootstrapSettingsHandler>();
        services.AddScoped<ListUnitsHandler>();
        services.AddScoped<CreateUnitHandler>();

        return services;
    }
}
