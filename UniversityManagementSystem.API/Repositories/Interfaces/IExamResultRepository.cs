using UniversityManagementSystem.API.DTOs;

namespace UniversityManagementSystem.API.Repositories.Interfaces
{
    public interface IExamResultRepository
    {
        Task<IEnumerable<ExamResultDto>> GetAllAsync();
        Task<ExamResultDto?> GetByIdAsync(int id);
        Task<ExamResultDto> CreateAsync(CreateExamResultDto dto);
        Task<bool> UpdateAsync(int id, UpdateExamResultDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
