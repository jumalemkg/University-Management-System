using UniversityManagementSystem.API.DTOs;

namespace UniversityManagementSystem.API.Repositories.Interfaces
{
    public interface IReportRepository
    {
        Task<IEnumerable<ReportDto>> GetAllAsync();
        Task<ReportDto?> GetByIdAsync(int id);
        Task<ReportDto> CreateAsync(CreateReportDto dto);
        Task<bool> UpdateAsync(int id, UpdateReportDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
