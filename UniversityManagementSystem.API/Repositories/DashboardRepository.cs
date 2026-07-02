using Microsoft.Data.SqlClient;
using UniversityManagementSystem.API.Data;
using UniversityManagementSystem.API.Repositories.Interfaces;

namespace UniversityManagementSystem.API.Repositories
{
    public class DashboardRepository : IDashboardRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public DashboardRepository(ISqlConnectionFactory factory) => _factory = factory;

        public async Task<object> GetSummaryAsync()
        {
            await using var conn = _factory.Create();
            await conn.OpenAsync();

            var cards = new
            {
                totalDepartments = await CountAsync(conn, "Departments"),
                totalStudents    = await CountAsync(conn, "Students"),
                totalCourses     = await CountAsync(conn, "Courses"),
                totalEnrollments = await CountAsync(conn, "Enrollments"),
                totalExams       = await CountAsync(conn, "Exams"),
                totalUsers       = await CountAsync(conn, "Users")
            };

            var studentsPerDepartment = await GroupAsync(conn, @"
                SELECT d.DepartmentName, COUNT(s.StudentId)
                FROM Departments d
                LEFT JOIN Students s ON s.DepartmentId = d.DepartmentId
                GROUP BY d.DepartmentName
                ORDER BY d.DepartmentName;");

            var coursesPerDepartment = await GroupAsync(conn, @"
                SELECT d.DepartmentName, COUNT(c.CourseId)
                FROM Departments d
                LEFT JOIN Courses c ON c.DepartmentId = d.DepartmentId
                GROUP BY d.DepartmentName
                ORDER BY d.DepartmentName;");

            var usersByRole = await GroupAsync(conn, @"
                SELECT Role, COUNT(*) FROM Users GROUP BY Role ORDER BY Role;");

            return new
            {
                cards,
                studentsPerDepartment,
                coursesPerDepartment,
                usersByRole
            };
        }

        private static async Task<int> CountAsync(SqlConnection conn, string table)
        {
            await using var cmd = new SqlCommand($"SELECT COUNT(*) FROM {table};", conn);
            return (int)(await cmd.ExecuteScalarAsync())!;
        }

        private static async Task<List<object>> GroupAsync(SqlConnection conn, string sql)
        {
            var list = new List<object>();
            await using var cmd = new SqlCommand(sql, conn);
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(new
                {
                    label = reader.IsDBNull(0) ? "Unknown" : reader.GetString(0),
                    total = reader.GetInt32(1)
                });
            }
            return list;
        }
    }
}
