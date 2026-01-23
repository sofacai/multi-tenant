using FluentValidation;

namespace SaasFactory.Application.Features.Tenants.Commands.CreateTenant;

public class CreateTenantCommandValidator : AbstractValidator<CreateTenantCommand>
{
    public CreateTenantCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("El nombre es requerido")
            .MaximumLength(200).WithMessage("El nombre no puede exceder 200 caracteres");

        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("El slug es requerido")
            .MaximumLength(100).WithMessage("El slug no puede exceder 100 caracteres")
            .Matches("^[a-z0-9-]+$").WithMessage("El slug solo puede contener letras minúsculas, números y guiones");

        RuleFor(x => x.AdminEmail)
            .NotEmpty().WithMessage("El email del administrador es requerido")
            .EmailAddress().WithMessage("El email no es válido");

        RuleFor(x => x.AdminFirstName)
            .NotEmpty().WithMessage("El nombre del administrador es requerido")
            .MaximumLength(100).WithMessage("El nombre no puede exceder 100 caracteres");

        RuleFor(x => x.AdminLastName)
            .NotEmpty().WithMessage("El apellido del administrador es requerido")
            .MaximumLength(100).WithMessage("El apellido no puede exceder 100 caracteres");

        RuleFor(x => x.PlanId)
            .NotEmpty().WithMessage("El plan es requerido");
    }
}
