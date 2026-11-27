namespace AngularApi.Models;

public sealed class Membership
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string TrainingType { get; set; } = "";
    public int DurationDays { get; set; }
    public int VisitLimit { get; set; }
    public decimal Price { get; set; }
    public bool IsActive { get; set; }
}
