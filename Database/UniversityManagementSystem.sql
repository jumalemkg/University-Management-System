/* =============================================================
   University Management System
   SQL Server database script  (run once in SSMS)
   Server:   DESKTOP-UL4DMO9\SQLEXPRESS
   Database: UniversityManagementSystem
   ============================================================= */

IF DB_ID('UniversityManagementSystem') IS NULL
    CREATE DATABASE UniversityManagementSystem;
GO

USE UniversityManagementSystem;
GO

/* ---------- Drop existing tables (child -> parent) ---------- */
IF OBJECT_ID('dbo.ExamResults', 'U') IS NOT NULL DROP TABLE dbo.ExamResults;
IF OBJECT_ID('dbo.Exams', 'U')       IS NOT NULL DROP TABLE dbo.Exams;
IF OBJECT_ID('dbo.Enrollments', 'U') IS NOT NULL DROP TABLE dbo.Enrollments;
IF OBJECT_ID('dbo.Reports', 'U')     IS NOT NULL DROP TABLE dbo.Reports;
IF OBJECT_ID('dbo.Courses', 'U')     IS NOT NULL DROP TABLE dbo.Courses;
IF OBJECT_ID('dbo.Students', 'U')    IS NOT NULL DROP TABLE dbo.Students;
IF OBJECT_ID('dbo.Users', 'U')       IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Departments', 'U') IS NOT NULL DROP TABLE dbo.Departments;
GO

/* ---------- Departments ---------- */
CREATE TABLE dbo.Departments
(
    DepartmentId   INT IDENTITY(1,1) PRIMARY KEY,
    DepartmentName NVARCHAR(100) NOT NULL
);
GO

/* ---------- Users ---------- */
CREATE TABLE dbo.Users
(
    UserId       INT IDENTITY(1,1) PRIMARY KEY,
    Username     NVARCHAR(50)  NOT NULL UNIQUE,
    PasswordHash NVARCHAR(256) NOT NULL,
    Role         NVARCHAR(20)  NOT NULL
);
GO

/* ---------- Students ---------- */
CREATE TABLE dbo.Students
(
    StudentId    INT IDENTITY(1,1) PRIMARY KEY,
    FullName     NVARCHAR(150) NOT NULL,
    Email        NVARCHAR(150) NULL,
    DepartmentId INT NOT NULL,
    CONSTRAINT FK_Students_Departments FOREIGN KEY (DepartmentId)
        REFERENCES dbo.Departments(DepartmentId)
);
GO

/* ---------- Courses ---------- */
CREATE TABLE dbo.Courses
(
    CourseId     INT IDENTITY(1,1) PRIMARY KEY,
    CourseTitle  NVARCHAR(150) NOT NULL,
    CreditHours  INT NOT NULL DEFAULT(0),
    DepartmentId INT NOT NULL,
    CONSTRAINT FK_Courses_Departments FOREIGN KEY (DepartmentId)
        REFERENCES dbo.Departments(DepartmentId)
);
GO

/* ---------- Enrollments ---------- */
CREATE TABLE dbo.Enrollments
(
    EnrollmentId INT IDENTITY(1,1) PRIMARY KEY,
    StudentId    INT NOT NULL,
    CourseId     INT NOT NULL,
    Grade        NVARCHAR(5) NULL,
    CONSTRAINT FK_Enrollments_Students FOREIGN KEY (StudentId)
        REFERENCES dbo.Students(StudentId),
    CONSTRAINT FK_Enrollments_Courses FOREIGN KEY (CourseId)
        REFERENCES dbo.Courses(CourseId)
);
GO

/* ---------- Exams ---------- */
CREATE TABLE dbo.Exams
(
    ExamId     INT IDENTITY(1,1) PRIMARY KEY,
    CourseId   INT NOT NULL,
    ExamName   NVARCHAR(50) NOT NULL,
    ExamDate   DATETIME NULL,
    TotalMarks INT NOT NULL DEFAULT(0),
    CONSTRAINT FK_Exams_Courses FOREIGN KEY (CourseId)
        REFERENCES dbo.Courses(CourseId)
);
GO

/* ---------- ExamResults ---------- */
CREATE TABLE dbo.ExamResults
(
    ResultId      INT IDENTITY(1,1) PRIMARY KEY,
    ExamId        INT NOT NULL,
    StudentId     INT NOT NULL,
    MarksObtained INT NOT NULL DEFAULT(0),
    CONSTRAINT FK_ExamResults_Exams FOREIGN KEY (ExamId)
        REFERENCES dbo.Exams(ExamId),
    CONSTRAINT FK_ExamResults_Students FOREIGN KEY (StudentId)
        REFERENCES dbo.Students(StudentId)
);
GO

/* ---------- Reports ---------- */
CREATE TABLE dbo.Reports
(
    ReportId      INT IDENTITY(1,1) PRIMARY KEY,
    Title         NVARCHAR(150) NOT NULL,
    ReportType    NVARCHAR(50) NULL,
    GeneratedDate DATETIME NULL,
    GeneratedBy   INT NOT NULL,
    CONSTRAINT FK_Reports_Users FOREIGN KEY (GeneratedBy)
        REFERENCES dbo.Users(UserId)
);
GO

/* =============================================================
   Seed data
   ============================================================= */

/* Admin login  ->  username: admin   password: Admin@123
   (BCrypt hash, verified by the API on login) */
INSERT INTO dbo.Users (Username, PasswordHash, Role) VALUES
('admin', '$2b$11$HgaxsVjNE.GDAmQ9Ae9d4eDdhyyC6sbIEa4E.JLe4V4pP.GSn8yye', 'Admin');
GO

INSERT INTO dbo.Departments (DepartmentName) VALUES
('Computer Science'),
('Information Technology'),
('Business Administration'),
('Engineering');
GO

INSERT INTO dbo.Students (FullName, Email, DepartmentId) VALUES
('Hudeifa Ahmed',  'hudeifa@jamhuriya.edu.so', 1),
('Amina Yusuf',    'amina@jamhuriya.edu.so',   1),
('Mohamed Ali',    'mohamed@jamhuriya.edu.so', 2),
('Fatima Hassan',  'fatima@jamhuriya.edu.so',  3);
GO

INSERT INTO dbo.Courses (CourseTitle, CreditHours, DepartmentId) VALUES
('Database Systems',        3, 1),
('Web Development',         4, 1),
('Computer Networks',       3, 2),
('Principles of Management',3, 3);
GO

INSERT INTO dbo.Enrollments (StudentId, CourseId, Grade) VALUES
(1, 1, 'A'),
(1, 2, 'A'),
(2, 1, 'B'),
(3, 3, 'B');
GO

INSERT INTO dbo.Exams (CourseId, ExamName, ExamDate, TotalMarks) VALUES
(1, 'Midterm', '2026-04-15', 40),
(1, 'Final',   '2026-06-10', 60),
(2, 'Midterm', '2026-04-18', 40);
GO

INSERT INTO dbo.ExamResults (ExamId, StudentId, MarksObtained) VALUES
(1, 1, 36),
(2, 1, 55),
(1, 2, 31);
GO

INSERT INTO dbo.Reports (Title, ReportType, GeneratedDate, GeneratedBy) VALUES
('Semester Enrollment Summary', 'Enrollment', GETDATE(), 1);
GO

PRINT 'UniversityManagementSystem database created and seeded successfully.';
GO
