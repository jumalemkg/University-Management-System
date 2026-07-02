using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class ExamResultRepository : IExamResultRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public ExamResultRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<ExamResultDto>> GetAllAsync()
        {
            var list = new List<ExamResultDto>();
            const string sql = @"
                SELECT r.ResultId, r.ExamId, ex.ExamName, r.StudentId, s.FullName, r.MarksObtained, ex.TotalMarks
                FROM ExamResults r
                LEFT JOIN Exams    ex ON ex.ExamId   = r.ExamId
                LEFT JOIN Students s  ON s.StudentId  = r.StudentId
                ORDER BY r.ResultId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                list.Add(Map(reader));
            return list;
        }

        public async Task<ExamResultDto?> GetByIdAsync(int id)
        {
            const string sql = @"
                SELECT r.ResultId, r.ExamId, ex.ExamName, r.StudentId, s.FullName, r.MarksObtained, ex.TotalMarks
                FROM ExamResults r
                LEFT JOIN Exams    ex ON ex.ExamId   = r.ExamId
                LEFT JOIN Students s  ON s.StudentId  = r.StudentId
                WHERE r.ResultId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            return await reader.ReadAsync() ? Map(reader) : null;
        }

        public async Task<ExamResultDto> CreateAsync(CreateExamResultDto dto)
        {
            const string sql = @"
                INSERT INTO ExamResults (ExamId, StudentId, MarksObtained)
                VALUES (@examId, @studentId, @marks);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@examId", dto.ExamId);
            cmd.Parameters.AddWithValue("@studentId", dto.StudentId);
            cmd.Parameters.AddWithValue("@marks", dto.MarksObtained);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return (await GetByIdAsync(newId))!;
        }

        public async Task<bool> UpdateAsync(int id, UpdateExamResultDto dto)
        {
            const string sql = @"
                UPDATE ExamResults
                SET ExamId = @examId, StudentId = @studentId, MarksObtained = @marks
                WHERE ResultId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@examId", dto.ExamId);
            cmd.Parameters.AddWithValue("@studentId", dto.StudentId);
            cmd.Parameters.AddWithValue("@marks", dto.MarksObtained);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            const string sql = "DELETE FROM ExamResults WHERE ResultId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        private static ExamResultDto Map(SqlDataReader r) => new()
        {
            ResultId = r.GetInt32(0),
            ExamId = r.GetInt32(1),
            ExamName = r.IsDBNull(2) ? null : r.GetString(2),
            StudentId = r.GetInt32(3),
            StudentName = r.IsDBNull(4) ? null : r.GetString(4),
            MarksObtained = r.GetInt32(5),
            TotalMarks = r.IsDBNull(6) ? 0 : r.GetInt32(6)
        };
    }
}
