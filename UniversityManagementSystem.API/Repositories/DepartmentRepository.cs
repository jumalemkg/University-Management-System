using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class DepartmentRepository : IDepartmentRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public DepartmentRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<DepartmentDto>> GetAllAsync()
        {
            var list = new List<DepartmentDto>();
            const string sql = @"
                SELECT d.DepartmentId, d.DepartmentName,
                       (SELECT COUNT(*) FROM Students s WHERE s.DepartmentId = d.DepartmentId) AS StudentCount,
                       (SELECT COUNT(*) FROM Courses  c WHERE c.DepartmentId = d.DepartmentId) AS CourseCount
                FROM Departments d
                ORDER BY d.DepartmentId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new DepartmentDto
                {
                    DepartmentId = reader.GetInt32(0),
                    DepartmentName = reader.GetString(1),
                    StudentCount = reader.GetInt32(2),
                    CourseCount = reader.GetInt32(3)
                });
            }
            return list;
        }

        public async Task<DepartmentDto?> GetByIdAsync(int id)
        {
            const string sql = @"
                SELECT d.DepartmentId, d.DepartmentName,
                       (SELECT COUNT(*) FROM Students s WHERE s.DepartmentId = d.DepartmentId) AS StudentCount,
                       (SELECT COUNT(*) FROM Courses  c WHERE c.DepartmentId = d.DepartmentId) AS CourseCount
                FROM Departments d
                WHERE d.DepartmentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new DepartmentDto
                {
                    DepartmentId = reader.GetInt32(0),
                    DepartmentName = reader.GetString(1),
                    StudentCount = reader.GetInt32(2),
                    CourseCount = reader.GetInt32(3)
                };
            }
            return null;
        }

        public async Task<DepartmentDto> CreateAsync(CreateDepartmentDto dto)
        {
            const string sql = @"
                INSERT INTO Departments (DepartmentName) VALUES (@name);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@name", dto.DepartmentName);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return new DepartmentDto
            {
                DepartmentId = newId,
                DepartmentName = dto.DepartmentName,
                StudentCount = 0,
                CourseCount = 0
            };
        }

        public async Task<bool> UpdateAsync(int id, UpdateDepartmentDto dto)
        {
            const string sql = "UPDATE Departments SET DepartmentName = @name WHERE DepartmentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@name", dto.DepartmentName);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            const string sql = "DELETE FROM Departments WHERE DepartmentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> HasDependentsAsync(int id)
        {
            const string sql = @"
                SELECT
                    (SELECT COUNT(*) FROM Students WHERE DepartmentId = @id) +
                    (SELECT COUNT(*) FROM Courses  WHERE DepartmentId = @id);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            var count = (int)(await cmd.ExecuteScalarAsync())!;
            return count > 0;
        }
    }
}
