using Microsoft.AspNetCore.Mvc;
using AngularApi.Models;

namespace AngularApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class MembershipsController : ControllerBase
{
    private static readonly object Gate = new();

    private static readonly List<Membership> Data = new()
    {
        new() { Id = Guid.NewGuid().ToString(), Name = "Ранковий старт", TrainingType = "Тренажерний зал", DurationDays = 30, VisitLimit = 12, Price = 1800m, IsActive = true },
        new() { Id = Guid.NewGuid().ToString(), Name = "Базовий місяць", TrainingType = "Тренажерний зал", DurationDays = 30, VisitLimit = 15, Price = 2400m, IsActive = true },
        new() { Id = Guid.NewGuid().ToString(), Name = "Груповий драйв", TrainingType = "Групові заняття", DurationDays = 30, VisitLimit = 12, Price = 2160m, IsActive = true },
        new() { Id = Guid.NewGuid().ToString(), Name = "Йога та баланс", TrainingType = "Йога та пілатес", DurationDays = 30, VisitLimit = 8, Price = 1600m, IsActive = true },
        new() { Id = Guid.NewGuid().ToString(), Name = "Аква-тонус", TrainingType = "Басейн та аквааеробіка", DurationDays = 30, VisitLimit = 10, Price = 2500m, IsActive = true },
        new() { Id = Guid.NewGuid().ToString(), Name = "Квартальний актив", TrainingType = "Тренажерний зал", DurationDays = 90, VisitLimit = 36, Price = 5400m, IsActive = true },
        new() { Id = Guid.NewGuid().ToString(), Name = "Літній пропуск", TrainingType = "Кардіо та групові", DurationDays = 60, VisitLimit = 20, Price = 3200m, IsActive = false },
        new() { Id = Guid.NewGuid().ToString(), Name = "Архівний зимовий", TrainingType = "Басейн та зал", DurationDays = 30, VisitLimit = 12, Price = 1920m, IsActive = false }
    };

    private static bool HasAtMostTwoDecimals(decimal value)
    {
        return decimal.Round(value, 2) == value;
    }

    [HttpGet]
    public ActionResult<Membership[]> Get()
    {
        lock (Gate)
        {
            return Ok(Data.ToArray());
        }
    }

    [HttpPost]
    public ActionResult<Membership> Post([FromBody] MembershipInput input)
    {
        string name = input.Name.Trim();
        string trainingType = input.TrainingType.Trim();

        if (name.Length < 2 || name.Length > 100)
        {
            return BadRequest(new { detail = "Назва після обрізання пробілів повинна містити від 2 до 100 символів." });
        }

        if (trainingType.Length < 2 || trainingType.Length > 100)
        {
            return BadRequest(new { detail = "Вид тренувань після обрізання пробілів повинен містити від 2 до 100 символів." });
        }

        if (input.DurationDays < 1 || input.DurationDays > 365)
        {
            return BadRequest(new { detail = "Тривалість абонемента має бути від 1 до 365 днів." });
        }

        if (input.VisitLimit < 1 || input.VisitLimit > 200)
        {
            return BadRequest(new { detail = "Ліміт відвідувань має бути від 1 до 200." });
        }

        if (input.Price < 1m || input.Price > 100000m || !HasAtMostTwoDecimals(input.Price))
        {
            return BadRequest(new { detail = "Ціна має бути в межах від 1 до 100 000 грн та мати не більше двох знаків після коми." });
        }

        lock (Gate)
        {
            if (Data.Any(m => string.Equals(m.Name, name, StringComparison.OrdinalIgnoreCase)))
            {
                return Conflict(new { detail = "Абонемент із такою назвою вже існує." });
            }

            var item = new Membership
            {
                Id = Guid.NewGuid().ToString(),
                Name = name,
                TrainingType = trainingType,
                DurationDays = input.DurationDays,
                VisitLimit = input.VisitLimit,
                Price = input.Price,
                IsActive = input.IsActive
            };

            Data.Add(item);
            return Ok(item);
        }
    }

    [HttpDelete("{id}")]
    public ActionResult<Membership> Delete(string id)
    {
        lock (Gate)
        {
            var item = Data.FirstOrDefault(m => m.Id == id);
            if (item is null)
            {
                return NotFound(new { detail = "Абонемент не знайдено." });
            }

            Data.Remove(item);
            return Ok(item);
        }
    }
}
