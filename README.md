# ClassConnect (STBA) 📚  
**Student–Teacher Booking Appointment System**

ClassConnect (STBA) is a role-based web application designed to streamline appointment scheduling and communication between students and teachers. The system eliminates manual coordination by providing a centralized platform for booking appointments, managing availability, and exchanging messages efficiently.

---

## 🚀 Features

### 🎓 Student Features
- Student registration and login using email and password
- Browse available teachers
- View available appointment slots created by teachers
- Book appointment slots
- View appointment status (pending, approved, cancelled)
- Send messages to teachers
- Track appointment history

### 👨‍🏫 Teacher Features
- Secure teacher login (accounts created by Admin)
- Create and manage appointment slots
- View appointment requests from students
- Approve or cancel appointment requests
- View and respond to student messages
- Track appointments by status

### 🛠️ Admin Features
- Admin registration and login
- Create and manage teacher accounts
- Review and approve or reject student registrations
- Monitor system-wide activity
- Control user access and maintain platform integrity

---

## 🔐 Authentication & Authorization

ClassConnect uses **Firebase Authentication** with **role-based access control**:

- **Admin**
  - Registers and logs in independently
  - Has full system access

- **Student**
  - Registers using the public registration form
  - Requires Admin approval before login access
  - Can book appointments only after approval

- **Teacher**
  - Cannot self-register
  - Accounts are created by Admin
  - Can log in once credentials are provided

Authentication ensures that each user can access only the features relevant to their role.

---

## 📅 Appointment Booking Flow

1. Teacher creates available appointment slots
2. Student views teachers and selects a suitable slot
3. Appointment request is created with **pending** status
4. Teacher reviews the request
5. Teacher approves or cancels the appointment
6. Status updates are visible to both student and teacher

This workflow ensures structured scheduling and prevents conflicts.

---

## 💬 Messaging System

- Students can send messages to teachers
- Teachers can view and reply to student messages
- Message status helps track communication
- Enables direct academic interaction within the platform

---

## 🧪 Application Verification Steps

Follow the steps below to verify the complete functionality of the application:

### 🛠️ Admin Verification
1. Register and log in as Admin.
2. Create teacher accounts and provide login credentials.
3. Review and approve student registrations.
4. Monitor overall system activity and user access.

### 👨‍🏫 Teacher Verification
1. Log in using admin-provided credentials.
2. Create and manage available appointment slots.
3. View appointment requests from students.
4. Approve or cancel appointment requests.
5. View and respond to student messages.

### 🎓 Student Verification
1. Register as a student using the public registration form.
2. Wait for Admin approval.
3. Log in after approval.
4. Browse available teachers and appointment slots.
5. Book an appointment slot.
6. Track appointment status and history.
7. Send messages to teachers and view responses.

---

## 📦 Data Handling & Firestore Structure

The application uses **Firebase Firestore** to store:
- User profiles (Admin, Teacher, Student)
- Appointment slots and booking details
- Appointment statuses
- Messages between students and teachers

The data structure is designed to be:
- Scalable
- Easy to query
- Suitable for real-time updates

---

## 🧰 Tech Stack
- **Frontend:** HTML, CSS, JavaScript  
- **Authentication:** Firebase Authentication  
- **Database:** Firebase Firestore  

---

## 📌 Project Highlights
- Role-based access control (Admin / Teacher / Student)
- Secure authentication and approval workflow
- Slot-based appointment scheduling
- Real-time data updates using Firebase
- Modular and maintainable JavaScript structure
- Clean and intuitive user interface

---

## 📄 Notes
- The project focuses on appointment management, access control, and real-time communication.
- Designed to demonstrate frontend development skills combined with Firebase backend services.
- Suitable for academic projects and full-stack portfolio demonstrations.

---

## 👩‍💻 Developer
**Ratna Priya Tiyyagura**

---

Feel free to explore, test, and extend the application!
