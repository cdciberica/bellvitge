# Expense Control Application - Bellvitge Hospital

A comprehensive expense tracking system with role-based access control designed for clinical environments.

## Features

### Role-Based Access Control
- **Admin**: Full system management, user creation, data export
- **Therapist**: Patient assignment, report generation, PDF downloads
- **Controller**: Weekly sheet management, daily allowance setting, expense signoff
- **User**: Expense entry, personal tracking, balance monitoring

### Core Functionality
- **Weekly Sheet Management**: Automated Monday-to-Sunday tracking periods
- **Real-time Expense Tracking**: Instant balance calculations and visual indicators
- **Daily Allowance Control**: Flexible budget setting per day/user
- **Controller Signoff System**: Secure daily validation with unique codes
- **Comprehensive Audit Trail**: Complete logging of all expense operations
- **PDF Report Generation**: Professional weekly summaries for therapists
- **Data Export**: CSV export functionality for backup and analysis

### Technical Features
- **MySQL Database**: Robust relational database with proper indexing
- **Responsive Design**: Mobile-first interface optimized for clinical use
- **Euro Currency Support**: Proper European formatting and localization
- **Offline Sync**: Local storage with sync capabilities
- **Security**: Password hashing, JWT authentication, SQL injection prevention

## Database Setup

### 1. Database Configuration
Update `config/database.json` with your MySQL connection details:

```json
{
  "development": {
    "host": "194.164.160.141",
    "user": "bellvitge2025",
    "password": "bellvitge#2025",
    "database": "bellvitge2025",
    "port": 3306,
    "charset": "utf8mb4",
    "timezone": "Europe/Amsterdam"
  }
}
```

### 2. Schema Creation
Run the schema creation script:
```bash
mysql -h 194.164.160.141 -u bellvitge2025 -p bellvitge2025 < database/schema.sql
```

### 3. Sample Data (Optional)
Load sample data for testing:
```bash
mysql -h 194.164.160.141 -u bellvitge2025 -p bellvitge2025 < database/seed.sql
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

## Default Test Accounts

After running the seed script, you can use these accounts for testing:

### Admin
- Email: `admin@bellvitge.com`
- Password: `admin123`

### Therapists
- Email: `maria.rodriguez@bellvitge.com` / Password: `therapist123`
- Email: `carlos.martinez@bellvitge.com` / Password: `therapist123`

### Controllers
- Email: `ana.garcia@bellvitge.com` / Password: `controller123` / Code: `ANA2025`
- Email: `pedro.lopez@bellvitge.com` / Password: `controller123` / Code: `PED2025`

### Users
- Email: `juan.perez@bellvitge.com` / Password: `user123`
- Email: `sofia.fernandez@bellvitge.com` / Password: `user123`

## Architecture

### Database Schema
- **Normalized Design**: Proper foreign key relationships and constraints
- **Audit Trail**: Complete logging system for all expense operations
- **Performance**: Optimized indexes for common query patterns
- **Security**: Row-level access control and data validation

### Frontend Architecture
- **React + TypeScript**: Type-safe component development
- **Tailwind CSS**: Utility-first styling with custom design system
- **Modular Components**: Reusable UI components with clear separation
- **State Management**: Context-based state with local storage persistence

### Backend Services
- **Database Layer**: Connection pooling and query optimization
- **Authentication**: JWT-based auth with bcrypt password hashing
- **API Services**: RESTful endpoints for all CRUD operations
- **File Generation**: PDF and CSV export capabilities

## Development Guidelines

### Code Organization
- Components organized by feature and role
- Services separated by domain (auth, database, reports)
- Types defined for all database entities
- Configuration externalized for different environments

### Security Considerations
- All passwords are hashed with bcrypt (12 rounds)
- JWT tokens with 24-hour expiration
- SQL injection prevention with parameterized queries
- Role-based access control at database and UI levels

### Performance Optimization
- Database connection pooling
- Efficient indexing strategy
- Lazy loading for large datasets
- Optimized bundle size with tree shaking

## Deployment

The application is designed for production deployment with:
- Environment-specific configuration
- Database migration scripts
- Health check endpoints
- Logging and monitoring capabilities

## Support

For technical support or feature requests, contact the development team or system administrator.