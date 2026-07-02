using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class StudentRepository : IStudentRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public StudentRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<StudentDto>> GetAllAsync()
        {
            var list = new List<StudentDto>();
            const string sql = @"
                SELECT s.StudentId, s.FullName, s.Email, s.DepartmentId, d.DepartmentName
                FROM Students s
                LEFT JOIN Departments d ON d.DepartmentId = s.DepartmentId
                ORDER BY s.StudentId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                list.Add(Map(reader));
            return list;
        }

        public async Task<StudentDto?> GetByIdAsync(int id)
        {
            const string sql = @"
                SELECT s.StudentId, s.FullName, s.Email, s.DepartmentId, d.DepartmentName
                FROM Students s
                LEFT JOIN Departments d ON d.DepartmentId = s.DepartmentId
                WHERE s.StudentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            return await reader.ReadAsync() ? Map(reader) : null;
        }

        public async Task<StudentDto> CreateAsync(CreateStudentDto dto)
        {
            const string sql = @"
                INSERT INTO Students (FullName, Email, DepartmentId)
                VALUES (@fullName, @email, @departmentId);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@fullName", dto.FullName);
            cmd.Parameters.AddWithValue("@email", (object?)dto.Email ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@departmentId", dto.DepartmentId);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return (await GetByIdAsync(newId))!;
        }

        public async Task<bool> UpdateAsync(int id, UpdateStudentDto dto)
        {
            const string sql = @"
                UPDATE Students
                SET FullName = @fullName, Email = @email, DepartmentId = @departmentId
                WHERE StudentId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@fullName", dto.FullName);
            cmd.Parameters.AddWithValue("@email", (object?)dto.Email ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@departmentId", dto.DepartmentId);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            // Remove dependent rows first (ExamResults, Enrollments) inside one transaction.
            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var tx = (SqlTransaction)await conn.BeginTransactionAsync();
            try
            {
                await Exec(conn, tx, "DELETE FROM ExamResults WHERE StudentId = @id;", id);
                await Exec(conn, tx, "DELETE FROM Enrollments WHERE StudentId = @id;", id);

                await using var cmd = new SqlCommand("DELETE FROM Students WHERE StudentId = @id;", conn, tx);
                cmd.Parameters.AddWithValue("@id", id);
                var rows = await cmd.ExecuteNonQueryAsync();

                await tx.CommitAsync();
                return rows > 0;
            }
            catch
            {
                await tx.RollbackAsync();
                throw;
            }
        }

        private static async Task Exec(SqlConnection conn, SqlTransaction tx, string sql, int id)
        {
            await using var cmd = new SqlCommand(sql, conn, tx);
            cmd.Parameters.AddWithValue("@id", id);
            await cmd.ExecuteNonQueryAsync();
        }

        private static StudentDto Map(SqlDataReader r) => new()
        {
            StudentId = r.GetInt32(0),
            FullName = r.GetString(1),
            Email = r.IsDBNull(2) ? null : r.GetString(2),
            DepartmentId = r.GetInt32(3),
            DepartmentName = r.IsDBNull(4) ? null : r.GetString(4)
        };
    }
}
