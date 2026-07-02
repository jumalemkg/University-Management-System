using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class ExamRepository : IExamRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public ExamRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<ExamDto>> GetAllAsync()
        {
            var list = new List<ExamDto>();
            const string sql = @"
                SELECT e.ExamId, e.CourseId, c.CourseTitle, e.ExamName, e.ExamDate, e.TotalMarks
                FROM Exams e
                LEFT JOIN Courses c ON c.CourseId = e.CourseId
                ORDER BY e.ExamId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                list.Add(Map(reader));
            return list;
        }

        public async Task<ExamDto?> GetByIdAsync(int id)
        {
            const string sql = @"
                SELECT e.ExamId, e.CourseId, c.CourseTitle, e.ExamName, e.ExamDate, e.TotalMarks
                FROM Exams e
                LEFT JOIN Courses c ON c.CourseId = e.CourseId
                WHERE e.ExamId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            return await reader.ReadAsync() ? Map(reader) : null;
        }

        public async Task<ExamDto> CreateAsync(CreateExamDto dto)
        {
            const string sql = @"
                INSERT INTO Exams (CourseId, ExamName, ExamDate, TotalMarks)
                VALUES (@courseId, @examName, @examDate, @totalMarks);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@courseId", dto.CourseId);
            cmd.Parameters.AddWithValue("@examName", dto.ExamName);
            cmd.Parameters.AddWithValue("@examDate", (object?)dto.ExamDate ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@totalMarks", dto.TotalMarks);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return (await GetByIdAsync(newId))!;
        }

        public async Task<bool> UpdateAsync(int id, UpdateExamDto dto)
        {
            const string sql = @"
                UPDATE Exams
                SET CourseId = @courseId, ExamName = @examName, ExamDate = @examDate, TotalMarks = @totalMarks
                WHERE ExamId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@courseId", dto.CourseId);
            cmd.Parameters.AddWithValue("@examName", dto.ExamName);
            cmd.Parameters.AddWithValue("@examDate", (object?)dto.ExamDate ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@totalMarks", dto.TotalMarks);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var tx = (SqlTransaction)await conn.BeginTransactionAsync();
            try
            {
                await using (var del = new SqlCommand("DELETE FROM ExamResults WHERE ExamId = @id;", conn, tx))
                {
                    del.Parameters.AddWithValue("@id", id);
                    await del.ExecuteNonQueryAsync();
                }

                await using var cmd = new SqlCommand("DELETE FROM Exams WHERE ExamId = @id;", conn, tx);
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

        private static ExamDto Map(SqlDataReader r) => new()
        {
            ExamId = r.GetInt32(0),
            CourseId = r.GetInt32(1),
            CourseTitle = r.IsDBNull(2) ? null : r.GetString(2),
            ExamName = r.GetString(3),
            ExamDate = r.IsDBNull(4) ? null : r.GetDateTime(4),
            TotalMarks = r.GetInt32(5)
        };
    }
}
