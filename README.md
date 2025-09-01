# Keep Kaam - Hire the Right Workers Faster

Keep Kaam is a modern hiring platform that connects companies with skilled workers using employability scores. Built with Next.js, Firebase, and Tailwind CSS.

## 🚀 Features

### For Companies
- **Company Registration**: Complete signup with company details, contact information, and hiring requirements
- **Worker Search**: Advanced search functionality to find workers by skills, location, and experience
- **Employability Scores**: AI-powered scoring system to assess worker capabilities
- **Direct Contact**: Connect directly with potential candidates
- **Requirements Posting**: Specify exact job requirements and number of workers needed

### For Workers
- **Quick Signup**: Simple email/password registration
- **Profile Completion**: Comprehensive profile with skills, experience, education, and location
- **Employability Score**: Get scored based on experience, skills, and qualifications
- **Job Opportunities**: Browse available companies and express interest
- **Skills Showcase**: Tag-based skill display for better visibility

### For Admins
- **Dashboard Overview**: Complete statistics and platform analytics
- **User Management**: View all registered companies and workers
- **Profile Monitoring**: Track profile completion rates and employability scores
- **Platform Analytics**: Monitor growth and user engagement

## 🛠 Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Components**: shadcn/ui with Tailwind CSS
- **Authentication**: Firebase Auth
- **Database**: Firestore (NoSQL)
- **Form Handling**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Styling**: Tailwind CSS with CSS variables

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ (Note: Current version uses Node 16 but upgrade recommended)
- npm or yarn
- Firebase project

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Keep-Kaamm
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Configuration
1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication (Email/Password)
3. Create a Firestore database
4. Get your Firebase configuration from Project Settings > General > Your apps

### 4. Environment Variables
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 5. Firebase Security Rules
Copy the rules from `firestore.rules` to your Firebase console:
1. Go to Firestore Database > Rules
2. Replace the default rules with the content from `firestore.rules`
3. Publish the rules

### 6. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗 Project Structure

```
Keep-Kaamm/
├── app/                          # Next.js App Router
│   ├── auth/                     # Authentication pages
│   │   ├── company-signup/       # Company registration
│   │   ├── worker-signup/        # Worker registration
│   │   └── signin/               # Login page
│   ├── company/dashboard/        # Company dashboard
│   ├── worker/dashboard/         # Worker dashboard
│   ├── admin/dashboard/          # Admin dashboard
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Landing page
├── components/ui/               # shadcn/ui components
├── contexts/                    # React contexts
│   └── auth-context.tsx        # Authentication context
├── lib/                        # Utility functions
│   ├── firebase.ts            # Firebase configuration
│   ├── services.ts            # Database services
│   ├── types.ts               # TypeScript types
│   └── utils.ts               # Utility functions
├── firestore.rules             # Firestore security rules
└── README.md                   # Project documentation
```

## 🔑 Core Features Implementation

### Authentication System
- Firebase Authentication with email/password
- Role-based access control (Company, Worker, Admin)
- Protected routes with authentication context
- Automatic redirection based on user roles

### Database Structure

#### Collections:
1. **userRoles**: Maps user IDs to their roles
2. **companies**: Company profiles and requirements
3. **workers**: Worker profiles and employability data

#### Security:
- Users can only access their own data
- Role-based read permissions
- Admins have access to all data

### Employability Scoring Algorithm
Simple scoring system based on:
- Years of experience (10 points per year)
- Number of skills (5 points per skill)
- Education completeness (10-20 points)
- Base score (30 points)
- Maximum score: 100 points

## 🎨 UI/UX Features

### Design System
- Modern gradient backgrounds
- Consistent color scheme (Blue for companies, Green for workers, Purple for admin)
- Responsive design for all screen sizes
- Smooth transitions and hover effects

### Components Used
- Cards for content organization
- Tabs for dashboard navigation
- Badges for skills and status
- Forms with validation
- Loading states and error handling

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Firebase Hosting
```bash
npm run build
firebase deploy
```

## 📱 Usage Guide

### For Companies:
1. Sign up with company details
2. Complete profile with hiring requirements
3. Search for workers using filters
4. Contact suitable candidates

### For Workers:
1. Register with email/password
2. Complete detailed profile
3. Get employability score
4. Browse job opportunities
5. Express interest in companies

### For Admins:
1. Access admin dashboard
2. Monitor platform statistics
3. View all users and their profiles
4. Track platform growth

## 🔧 Customization

### Adding New Features
1. **Database**: Add new collections/fields in `lib/services.ts`
2. **UI**: Create components in `components/` directory
3. **Routes**: Add pages in `app/` directory
4. **Types**: Update interfaces in `lib/types.ts`

### Styling
- Customize colors in `tailwind.config.js`
- Modify component styles in `components/ui/`
- Update global styles in `app/globals.css`

## 🛡 Security Considerations

### Current Implementation:
- Firestore security rules prevent unauthorized access
- Client-side route protection
- Input validation with Zod schemas

### Recommended Enhancements:
- Email verification for new accounts
- Password reset functionality
- Rate limiting for API calls
- Server-side validation
- Admin user verification

## 📊 Future Enhancements

### Planned Features:
1. **Advanced Search**: Elasticsearch integration
2. **Messaging System**: Real-time chat between companies and workers
3. **Application Tracking**: Job application status management
4. **Analytics Dashboard**: Detailed platform analytics
5. **Mobile App**: React Native implementation
6. **AI Matching**: Machine learning for better job matching
7. **Video Profiles**: Video introduction feature
8. **Certification Verification**: Third-party skill verification

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Email: support@keepkaam.com
- Documentation: Check this README and code comments

## 🙏 Acknowledgments

- shadcn/ui for beautiful components
- Firebase for backend services
- Vercel for hosting
- Lucide for icons
- Tailwind CSS for styling

---

**Keep Kaam** - Connecting the right workers with the right opportunities! 🚀
