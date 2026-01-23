using FluentValidation;

namespace SaasFactory.Application.Features.Plans.Commands.CreatePlan;

public class CreatePlanCommandValidator : AbstractValidator<CreatePlanCommand>
{
    public CreatePlanCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("El nombre es requerido")
            .MaximumLength(100).WithMessage("El nombre no puede exceder 100 caracteres");

        RuleFor(x => x.Price)
            .GreaterThanOrEqualTo(0).WithMessage("El precio no puede ser negativo");

        RuleFor(x => x.Currency)
            .NotEmpty().WithMessage("La moneda es requerida")
            .MaximumLength(3).WithMessage("La moneda debe ser un código de 3 caracteres");

        RuleFor(x => x.BillingPeriod)
            .NotEmpty().WithMessage("El período de facturación es requerido")
            .Must(x => new[] { "monthly", "yearly" }.Contains(x.ToLower()))
            .WithMessage("Período de facturación debe ser monthly o yearly");

        RuleFor(x => x.MaxUsers)
            .GreaterThan(0).WithMessage("El máximo de usuarios debe ser mayor a 0");

        RuleFor(x => x.MaxClients)
            .GreaterThan(0).When(x => x.MaxClients.HasValue)
            .WithMessage("El máximo de clientes debe ser mayor a 0");

        RuleFor(x => x.SortOrder)
            .GreaterThanOrEqualTo(0).WithMessage("El orden debe ser 0 o mayor");
    }
}
