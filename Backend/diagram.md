```mermaid
classDiagram

    class User {
        +String name
        +String email
        -String password
        +String role
        +String status
        +Date lastLogin
        +Boolean isEmailVerified
        +Date createdAt
        +Date updatedAt
    }

    class Profile {
        +String avatar
        +String phone
        +String address
        +String bio
        +Date dateOfBirth
    }

    class Course {
        +String title
        +String slug
        +String description
        +String category
        +String level
        +Number price
        +String status
        +Number enrolledCount
        +Number rating
        +Date createdAt
        +Date updatedAt
    }

    class Enrollment {
        +String status
        +Number progress
        +Date enrolledAt
        +Date completedAt
        +Date lastAccessedAt
        +Boolean certificateIssued
        +String certificateUrl
        +String notes
        +Date createdAt
        +Date updatedAt
    }

    class CompletedLesson {
        +ObjectId lessonId
        +Date completedAt
    }

    class PaymentInfo {
        +Number amount
        +String transactionId
        +String paymentMethod
        +Date paidAt
    }

    class Assignment

    %% Relationships
    User --> Profile : has
    User --> Enrollment : enrollments
    User --> Course : courses

    Course --> User : instructor
    Course --> User : students
    Course --> Enrollment : enrollments
    Course --> Assignment

    Enrollment --> User : student
    Enrollment --> Course : course
    Enrollment --> CompletedLesson : completedLessons
    Enrollment --> PaymentInfo : paymentInfo
```
