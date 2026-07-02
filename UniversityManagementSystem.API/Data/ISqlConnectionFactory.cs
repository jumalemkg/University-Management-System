using Microsoft.Data.SqlClient;

namespace UniversityManagementSystem.API.Data
{
    public interface ISqlConnectionFactory
    {
        SqlConnection Create();
    }
}
