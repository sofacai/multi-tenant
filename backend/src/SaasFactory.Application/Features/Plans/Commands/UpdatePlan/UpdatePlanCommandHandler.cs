using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Plans.Commands.UpdatePlan;

public class UpdatePlanCommandHandler : IRequestHandler<UpdatePlanCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;

    public UpdatePlanCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result> Handle(UpdatePlanCommand request, CancellationToken cancellationToken)
    {
        var plan = await _context.Plans
            .FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken);

        if (plan == null)
        {
            return Result.Fail("Plan no encontrado");
        }

        // Validate name is unique (excluding current plan)
        var nameExists = await _context.Plans
            .AnyAsync(p => p.Name.ToLower() == request.Name.ToLower() && p.Id != request.Id, cancellationToken);

        if (nameExists)
        {
            return Result.Fail("Ya existe otro plan con este nombre");
        }

        plan.Name = request.Name;
        plan.Description = request.Description;
        plan.Price = request.Price;
        plan.Currency = request.Currency;
        plan.BillingPeriod = request.BillingPeriod;
        plan.MaxUsers = request.MaxUsers;
        plan.MaxClients = request.MaxClients;
        plan.Features = request.Features;
        plan.SortOrder = request.SortOrder;
        plan.IsActive = request.IsActive;
        plan.UpdatedAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Plan actualizado exitosamente");
    }
}
