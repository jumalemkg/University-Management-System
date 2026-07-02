namespace UniversityManagementSystem.API.Repositories.Interfaces
{
    public interface IDashboardRepository
    {
        Task<object> GetSummaryAsync();
    }
}
