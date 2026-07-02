using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class ReportRepository : IReportRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public ReportRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<ReportDto>> GetAllAsync()
        {
            var list = new List<ReportDto>();
            const string sql = @"
                SELECT r.ReportId, r.Title, r.ReportType, r.GeneratedDate, r.GeneratedBy, u.Username
                FROM Reports r
                LEFT JOIN Users u ON u.UserId = r.GeneratedBy
                ORDER BY r.ReportId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                list.Add(Map(reader));
            return list;
        }

        public async Task<ReportDto?> GetByIdAsync(int id)
        {
            const string sql = @"
                SELECT r.ReportId, r.Title, r.ReportType, r.GeneratedDate, r.GeneratedBy, u.Username
                FROM Reports r
                LEFT JOIN Users u ON u.UserId = r.GeneratedBy
                WHERE r.ReportId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            return await reader.ReadAsync() ? Map(reader) : null;
        }

        public async Task<ReportDto> CreateAsync(CreateReportDto dto)
        {
            const string sql = @"
                INSERT INTO Reports (Title, ReportType, GeneratedDate, GeneratedBy)
                VALUES (@title, @reportType, GETDATE(), @generatedBy);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@title", dto.Title);
            cmd.Parameters.AddWithValue("@reportType", (object?)dto.ReportType ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@generatedBy", dto.GeneratedBy);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return (await GetByIdAsync(newId))!;
        }

        public async Task<bool> UpdateAsync(int id, UpdateReportDto dto)
        {
            const string sql = @"
                UPDATE Reports
                SET Title = @title, ReportType = @reportType, GeneratedBy = @generatedBy
                WHERE ReportId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@title", dto.Title);
            cmd.Parameters.AddWithValue("@reportType", (object?)dto.ReportType ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@generatedBy", dto.GeneratedBy);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            const string sql = "DELETE FROM Reports WHERE ReportId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        private static ReportDto Map(SqlDataReader r) => new()
        {
            ReportId = r.GetInt32(0),
            Title = r.GetString(1),
            ReportType = r.IsDBNull(2) ? null : r.GetString(2),
            GeneratedDate = r.IsDBNull(3) ? null : r.GetDateTime(3),
            GeneratedBy = r.GetInt32(4),
            GeneratedByUsername = r.IsDBNull(5) ? null : r.GetString(5)
        };
    }
}
