namespace UniversityManagementSystem.API.Models
{
    public class Student
    {
        public int StudentId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string? Email { get; set; }
        public int DepartmentId { get; set; }
    }
}
