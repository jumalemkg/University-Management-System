using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class CourseRepository : ICourseRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public CourseRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<CourseDto>> GetAllAsync()
        {
            var list = new List<CourseDto>();
            const string sql = @"
                SELECT c.CourseId, c.CourseTitle, c.CreditHours, c.DepartmentId, d.DepartmentName
                FROM Courses c
                LEFT JOIN Departments d ON d.DepartmentId = c.DepartmentId
                ORDER BY c.CourseId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                list.Add(Map(reader));
            return list;
        }

        public async Task<CourseDto?> GetByIdAsync(int id)
        {
            const string sql = @"
                SELECT c.CourseId, c.CourseTitle, c.CreditHours, c.DepartmentId, d.DepartmentName
                FROM Courses c
                LEFT JOIN Departments d ON d.DepartmentId = c.DepartmentId
                WHERE c.CourseId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            return await reader.ReadAsync() ? Map(reader) : null;
        }

        public async Task<CourseDto> CreateAsync(CreateCourseDto dto)
        {
            const string sql = @"
                INSERT INTO Courses (CourseTitle, CreditHours, DepartmentId)
                VALUES (@title, @credits, @departmentId);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@title", dto.CourseTitle);
            cmd.Parameters.AddWithValue("@credits", dto.CreditHours);
            cmd.Parameters.AddWithValue("@departmentId", dto.DepartmentId);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return (await GetByIdAsync(newId))!;
        }

        public async Task<bool> UpdateAsync(int id, UpdateCourseDto dto)
        {
            const string sql = @"
                UPDATE Courses
                SET CourseTitle = @title, CreditHours = @credits, DepartmentId = @departmentId
                WHERE CourseId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@title", dto.CourseTitle);
            cmd.Parameters.AddWithValue("@credits", dto.CreditHours);
            cmd.Parameters.AddWithValue("@departmentId", dto.DepartmentId);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            // Remove dependents: ExamResults of the course's exams, then Exams, then Enrollments.
            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var tx = (SqlTransaction)await conn.BeginTransactionAsync();
            try
            {
                await Exec(conn, tx,
                    "DELETE FROM ExamResults WHERE ExamId IN (SELECT ExamId FROM Exams WHERE CourseId = @id);", id);
                await Exec(conn, tx, "DELETE FROM Exams WHERE CourseId = @id;", id);
                await Exec(conn, tx, "DELETE FROM Enrollments WHERE CourseId = @id;", id);

                await using var cmd = new SqlCommand("DELETE FROM Courses WHERE CourseId = @id;", conn, tx);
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

        private static CourseDto Map(SqlDataReader r) => new()
        {
            CourseId = r.GetInt32(0),
            CourseTitle = r.GetString(1),
            CreditHours = r.GetInt32(2),
            DepartmentId = r.GetInt32(3),
            DepartmentName = r.IsDBNull(4) ? null : r.GetString(4)
        };
    }
}
