using UniversityManagementSystem.API.DTOs;

namespace UniversityManagementSystem.API.Repositories.Interfaces
{
    public interface ICourseRepository
    {
        Task<IEnumerable<CourseDto>> GetAllAsync();
        Task<CourseDto?> GetByIdAsync(int id);
        Task<CourseDto> CreateAsync(CreateCourseDto dto);
        Task<bool> UpdateAsync(int id, UpdateCourseDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
