using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.DTOs;
using UniversityManagementSystem.API.Models;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public UserRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<IEnumerable<UserDto>> GetAllAsync()
        {
            var list = new List<UserDto>();
            const string sql = "SELECT UserId, Username, Role FROM Users ORDER BY UserId;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new UserDto
                {
                    UserId = reader.GetInt32(0),
                    Username = reader.GetString(1),
                    Role = reader.GetString(2)
                });
            }
            return list;
        }

        public async Task<UserDto?> GetByIdAsync(int id)
        {
            const string sql = "SELECT UserId, Username, Role FROM Users WHERE UserId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new UserDto
                {
                    UserId = reader.GetInt32(0),
                    Username = reader.GetString(1),
                    Role = reader.GetString(2)
                };
            }
            return null;
        }

        public async Task<User?> GetByUsernameAsync(string username)
        {
            const string sql = "SELECT UserId, Username, PasswordHash, Role FROM Users WHERE Username = @username;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@username", username);
            await using var reader = await cmd.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return new User
                {
                    UserId = reader.GetInt32(0),
                    Username = reader.GetString(1),
                    PasswordHash = reader.GetString(2),
                    Role = reader.GetString(3)
                };
            }
            return null;
        }

        public async Task<bool> UsernameExistsAsync(string username)
        {
            const string sql = "SELECT COUNT(*) FROM Users WHERE Username = @username;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@username", username);
            return (int)(await cmd.ExecuteScalarAsync())! > 0;
        }

        public async Task<UserDto> CreateAsync(string username, string passwordHash, string role)
        {
            const string sql = @"
                INSERT INTO Users (Username, PasswordHash, Role)
                VALUES (@username, @passwordHash, @role);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@username", username);
            cmd.Parameters.AddWithValue("@passwordHash", passwordHash);
            cmd.Parameters.AddWithValue("@role", role);
            var newId = (int)(await cmd.ExecuteScalarAsync())!;

            return new UserDto { UserId = newId, Username = username, Role = role };
        }

        public async Task<bool> UpdateAsync(int id, string username, string role, string? passwordHash)
        {
            var sql = passwordHash is null
                ? "UPDATE Users SET Username = @username, Role = @role WHERE UserId = @id;"
                : "UPDATE Users SET Username = @username, Role = @role, PasswordHash = @passwordHash WHERE UserId = @id;";

            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@username", username);
            cmd.Parameters.AddWithValue("@role", role);
            cmd.Parameters.AddWithValue("@id", id);
            if (passwordHash is not null)
                cmd.Parameters.AddWithValue("@passwordHash", passwordHash);
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            await using var conn = _factory.Create();
            await conn.OpenAsync();
            await using var tx = (SqlTransaction)await conn.BeginTransactionAsync();
            try
            {
                await using (var del = new SqlCommand("DELETE FROM Reports WHERE GeneratedBy = @id;", conn, tx))
                {
                    del.Parameters.AddWithValue("@id", id);
                    await del.ExecuteNonQueryAsync();
                }

                await using var cmd = new SqlCommand("DELETE FROM Users WHERE UserId = @id;", conn, tx);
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
    }
}
