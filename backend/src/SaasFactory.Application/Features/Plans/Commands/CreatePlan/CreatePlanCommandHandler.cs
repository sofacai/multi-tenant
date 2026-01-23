using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Application.Features.Plans.Commands.CreatePlan;

public class CreatePlanCommandHandler : IRequestHandler<CreatePlanCommand, Result<Guid>>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;

    public CreatePlanCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result<Guid>> Handle(CreatePlanCommand request, CancellationToken cancellationToken)
    {
        // Validate name is unique
        var nameExists = await _context.Plans
            .AnyAsync(p => p.Name.ToLower() == request.Name.ToLower(), cancellationToken);

        if (nameExists)
        {
            return Result<Guid>.Fail("Ya existe un plan con este nombre");
        }

        var plan = new Plan
        {
            Name = request.Name,
            Description = request.Description,
            Price = request.Price,
            Currency = request.Currency,
            BillingPeriod = request.BillingPeriod,
            MaxUsers = request.MaxUsers,
            MaxClients = request.MaxClients,
            Features = request.Features,
            SortOrder = request.SortOrder,
            IsActive = true,
            CreatedAt = _dateTimeService.UtcNow,
            UpdatedAt = _dateTimeService.UtcNow
        };

        _context.Plans.Add(plan);
        await _context.SaveChangesAsync(cancellationToken);

        return Result<Guid>.Ok(plan.Id, "Plan creado exitosamente");
    }
}
