using UniversityManagementSystem.API.DTOs;

namespace UniversityManagementSystem.API.Repositories.Interfaces
{
    public interface IEnrollmentRepository
    {
        Task<IEnumerable<EnrollmentDto>> GetAllAsync();
        Task<EnrollmentDto?> GetByIdAsync(int id);
        Task<EnrollmentDto> CreateAsync(CreateEnrollmentDto dto);
        Task<bool> UpdateAsync(int id, UpdateEnrollmentDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
