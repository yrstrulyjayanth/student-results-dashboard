-- SQL script for creating the student_results table

-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS student_dashboard;

-- Use the created database
USE student_dashboard;

-- Drop the table if it already exists (useful for development)
DROP TABLE IF EXISTS student_results;

-- Create the main table for storing student results
CREATE TABLE student_results (
    -- Unique identifier for each record
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- Student's full name, cannot be empty
    student_name VARCHAR(255) NOT NULL,

    -- Student's roll number, should be unique for each student
    roll_number VARCHAR(50) NOT NULL UNIQUE,

    -- Subject for which the result is recorded
    subject VARCHAR(100) NOT NULL,

    -- Marks obtained in the subject
    marks INT NOT NULL,

    -- Result status, e.g., 'Pass' or 'Fail'
    result ENUM('Pass', 'Fail') NOT NULL,

    -- Timestamp for when the record was created
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Timestamp for when the record was last updated
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data for testing (30 students)
INSERT INTO student_results (student_name, roll_number, subject, marks, result) VALUES
('Alice Johnson', 'S001', 'Computer Science', 85, 'Pass'),
('Bob Williams', 'S002', 'History', 65, 'Pass'),
('Charlie Brown', 'S003', 'Mathematics', 35, 'Fail'),
('Diana Miller', 'S004', 'Physics', 92, 'Pass'),
('Ethan Davis', 'S005', 'Chemistry', 48, 'Fail'),
('Fiona Garcia', 'S006', 'Biology', 78, 'Pass'),
('George Rodriguez', 'S007', 'English', 88, 'Pass'),
('Hannah Martinez', 'S008', 'Computer Science', 95, 'Pass'),
('Ian Hernandez', 'S009', 'History', 55, 'Pass'),
('Jasmine Lopez', 'S010', 'Mathematics', 72, 'Pass'),
('Kevin Gonzalez', 'S011', 'Physics', 29, 'Fail'),
('Laura Wilson', 'S012', 'Chemistry', 81, 'Pass'),
('Mason Anderson', 'S013', 'Biology', 67, 'Pass'),
('Nora Thomas', 'S014', 'English', 94, 'Pass'),
('Oscar Taylor', 'S015', 'Computer Science', 60, 'Pass'),
('Penelope Moore', 'S016', 'History', 40, 'Fail'),
('Quinn Jackson', 'S017', 'Mathematics', 89, 'Pass'),
('Riley White', 'S018', 'Physics', 76, 'Pass'),
('Sophia Harris', 'S019', 'Chemistry', 91, 'Pass'),
('Thomas Martin', 'S020', 'Biology', 58, 'Pass'),
('Uma Thompson', 'S021', 'English', 82, 'Pass'),
('Victor Garcia', 'S022', 'Computer Science', 77, 'Pass'),
('Willow Clark', 'S023', 'History', 68, 'Pass'),
('Xavier Lewis', 'S024', 'Mathematics', 93, 'Pass'),
('Yara Robinson', 'S025', 'Physics', 45, 'Fail'),
('Zane Walker', 'S026', 'Chemistry', 86, 'Pass'),
('Ava Hall', 'S027', 'Biology', 79, 'Pass'),
('Benjamin Allen', 'S028', 'English', 62, 'Pass'),
('Chloe Young', 'S029', 'Computer Science', 98, 'Pass'),
('Daniel King', 'S030', 'History', 33, 'Fail');

