using UniversityManagementSystem.API.DTOs;

namespace UniversityManagementSystem.API.Repositories.Interfaces
{
    public interface IExamRepository
    {
        Task<IEnumerable<ExamDto>> GetAllAsync();
        Task<ExamDto?> GetByIdAsync(int id);
        Task<ExamDto> CreateAsync(CreateExamDto dto);
        Task<bool> UpdateAsync(int id, UpdateExamDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
