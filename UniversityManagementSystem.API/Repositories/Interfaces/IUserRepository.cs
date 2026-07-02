using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Models;

namespace UniversityManagementSystem.API.Repositories.Interfaces
{
    public interface IUserRepository
    {
        Task<IEnumerable<UserDto>> GetAllAsync();
        Task<UserDto?> GetByIdAsync(int id);
        Task<User?> GetByUsernameAsync(string username);
        Task<bool> UsernameExistsAsync(string username);
        Task<UserDto> CreateAsync(string username, string passwordHash, string role);
        Task<bool> UpdateAsync(int id, string username, string role, string? passwordHash);
        Task<bool> DeleteAsync(int id);
    }
}
