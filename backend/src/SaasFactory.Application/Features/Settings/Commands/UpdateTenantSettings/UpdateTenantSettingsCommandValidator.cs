using FluentValidation;

namespace SaasFactory.Application.Features.Settings.Commands.UpdateTenantSettings;

public class UpdateTenantSettingsCommandValidator : AbstractValidator<UpdateTenantSettingsCommand>
{
    public UpdateTenantSettingsCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("El nombre es requerido")
            .MaximumLength(100).WithMessage("El nombre no puede exceder 100 caracteres");

        RuleFor(x => x.LogoUrl)
            .MaximumLength(500).WithMessage("La URL del logo no puede exceder 500 caracteres");

        RuleFor(x => x.PrimaryColor)
            .MaximumLength(7).WithMessage("El color primario debe ser un código hexadecimal válido")
            .Matches(@"^#[0-9A-Fa-f]{6}$").When(x => !string.IsNullOrEmpty(x.PrimaryColor))
            .WithMessage("Formato de color inválido (ej: #FF5733)");

        RuleFor(x => x.SecondaryColor)
            .MaximumLength(7).WithMessage("El color secundario debe ser un código hexadecimal válido")
            .Matches(@"^#[0-9A-Fa-f]{6}$").When(x => !string.IsNullOrEmpty(x.SecondaryColor))
            .WithMessage("Formato de color inválido (ej: #FF5733)");

        RuleFor(x => x.Address)
            .MaximumLength(500).WithMessage("La dirección no puede exceder 500 caracteres");

        RuleFor(x => x.Email)
            .EmailAddress().When(x => !string.IsNullOrEmpty(x.Email))
            .WithMessage("Email inválido")
            .MaximumLength(255).WithMessage("El email no puede exceder 255 caracteres");

        RuleFor(x => x.Timezone)
            .NotEmpty().WithMessage("La zona horaria es requerida")
            .MaximumLength(50).WithMessage("La zona horaria no puede exceder 50 caracteres");
    }
}
