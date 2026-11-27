using System.ComponentModel.DataAnnotations;

namespace AngularApi.Models;

public sealed class MembershipInput
{
    [Required(ErrorMessage = "Вкажіть назву абонемента.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Назва: від 2 до 100 символів.")]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = "Вкажіть вид тренувань.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Вид тренувань: від 2 до 100 символів.")]
    public string TrainingType { get; set; } = "";

    [Range(1, 365, ErrorMessage = "Тривалість: від 1 до 365 днів.")]
    public int DurationDays { get; set; }

    [Range(1, 200, ErrorMessage = "Ліміт відвідувань: від 1 до 200.")]
    public int VisitLimit { get; set; }

    [Range(1, 100000, ErrorMessage = "Ціна: від 1 до 100 000 грн.")]
    public decimal Price { get; set; }

    public bool IsActive { get; set; }
}
