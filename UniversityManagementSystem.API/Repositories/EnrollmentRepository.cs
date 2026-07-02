using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class EnrollmentRepository : IEnrollmentRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public EnrollmentRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<EnrollmentDto>> GetAllAsync()
        {
            var list = new List<EnrollmentDto>();
            const string sql = @"
                SELECT e.EnrollmentId, e.StudentId, s.FullName, e.CourseId, c.CourseTitle, e.Grade
                FROM Enrollments e
                LEFT JOIN Students s ON s.StudentId = e.StudentId
                LEFT JOIN Courses  c ON c.CourseId  = e.CourseId
                ORDER BY e.EnrollmentId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                list.Add(Map(reader));
            return list;
        }

        public async Task<EnrollmentDto?> GetByIdAsync(int id)
        {
            const string sql = @"
                SELECT e.EnrollmentId, e.StudentId, s.FullName, e.CourseId, c.CourseTitle, e.Grade
                FROM Enrollments e
                LEFT JOIN Students s ON s.StudentId = e.StudentId
                LEFT JOIN Courses  c ON c.CourseId  = e.CourseId
                WHERE e.EnrollmentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            return await reader.ReadAsync() ? Map(reader) : null;
        }

        public async Task<EnrollmentDto> CreateAsync(CreateEnrollmentDto dto)
        {
            const string sql = @"
                INSERT INTO Enrollments (StudentId, CourseId, Grade)
                VALUES (@studentId, @courseId, @grade);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@studentId", dto.StudentId);
            cmd.Parameters.AddWithValue("@courseId", dto.CourseId);
            cmd.Parameters.AddWithValue("@grade", (object?)dto.Grade ?? DBNull.Value);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return (await GetByIdAsync(newId))!;
        }

        public async Task<bool> UpdateAsync(int id, UpdateEnrollmentDto dto)
        {
            const string sql = @"
                UPDATE Enrollments
                SET StudentId = @studentId, CourseId = @courseId, Grade = @grade
                WHERE EnrollmentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@studentId", dto.StudentId);
            cmd.Parameters.AddWithValue("@courseId", dto.CourseId);
            cmd.Parameters.AddWithValue("@grade", (object?)dto.Grade ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            const string sql = "DELETE FROM Enrollments WHERE EnrollmentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        private static EnrollmentDto Map(SqlDataReader r) => new()
        {
            EnrollmentId = r.GetInt32(0),
            StudentId = r.GetInt32(1),
            StudentName = r.IsDBNull(2) ? null : r.GetString(2),
            CourseId = r.GetInt32(3),
            CourseTitle = r.IsDBNull(4) ? null : r.GetString(4),
            Grade = r.IsDBNull(5) ? null : r.GetString(5)
        };
    }
}
