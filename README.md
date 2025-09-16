# Query Max - AI-Powered Data Analysis Tool

A modern, intelligent data analysis platform that combines AI-powered SQL query generation, data visualization, and comprehensive analytics in a clean, intuitive interface.

## 🚀 Features

- **AI-Powered SQL Generation**: Generate complex SQL queries using natural language
- **Interactive Data Visualization**: Create charts and graphs with intelligent recommendations
- **Real-time Data Analysis**: Get instant insights and recommendations
- **Oracle Database Integration**: Direct connection to Oracle databases
- **Modern UI/UX**: Clean, responsive design built with React and Tailwind CSS
- **Tag-based Processing**: Use `#sql`, `#chart`, `#analysis`, `#explain` tags for specific functionality

## 🛠️ Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Recharts** for data visualization
- **Framer Motion** for animations

### Backend
- **Node.js** with Express
- **Oracle Database** integration
- **Python** for data processing
- **CORS** enabled for cross-origin requests

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- Oracle Database access
- Git

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Ritika150702/query_max.git
cd query_max
```

### 2. Environment Configuration

Create a `.env` file in the root directory:
```bash
cp clientnest-chat/env.example .env
```

Edit the `.env` file with your actual API keys:
```env
# OpenAI API Configuration
VITE_OPENAI_API_KEY=your_actual_openai_api_key_here
VITE_OPENAI_API_URL=https://api.openai.com/v1

# Backend API Configuration
VITE_BACKEND_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies

#### Frontend Dependencies
```bash
npm install
```

#### Backend Dependencies
```bash
cd backend
npm install
```

#### Python Dependencies
```bash
pip install -r requirements.txt
```

### 4. Database Setup

1. Ensure your Oracle database is accessible
2. Update database connection details in `backend/services/database.js`
3. Run the schema generator:
```bash
python generator.py
```

### 5. Start the Application

#### Start Backend Server
```bash
cd backend
npm run dev
```

#### Start Frontend Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🎯 Usage

### Tag-based Commands

- **#sql** - Generate SQL queries
  ```
  Show me all customers from New York #sql
  ```

- **#chart** - Get visualization recommendations
  ```
  Create a bar chart for sales data #chart
  ```

- **#analysis** - Perform data analysis
  ```
  Analyze customer behavior patterns #analysis
  ```

- **#explain** - Get detailed explanations
  ```
  Explain how this query works #explain
  ```

### Example Workflows

1. **Data Query & Visualization**:
   - Ask: "Show me monthly sales trends #sql"
   - Get SQL query and execute it
   - Ask: "Create a line chart for this data #chart"
   - Get visualization recommendations

2. **Data Analysis**:
   - Ask: "Analyze customer retention rates #analysis"
   - Get comprehensive analysis with insights and recommendations

## 🔒 Security

- All API keys are stored in environment variables
- Database credentials are secured
- CORS is properly configured
- Rate limiting is implemented

## 📁 Project Structure

```
query_max/
├── src/                    # Frontend React application
│   ├── components/         # Reusable UI components
│   ├── pages/             # Page components
│   ├── services/          # API services
│   └── utils/             # Utility functions
├── backend/               # Backend Express server
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   └── middleware/        # Custom middleware
├── docs/                  # Documentation
└── clientnest-chat/       # Additional chat functionality
```

## 🚀 Deployment

### Frontend Deployment
```bash
npm run build
```

### Backend Deployment
Ensure all environment variables are set in your production environment.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the documentation in the `docs/` folder
2. Review the example files in `backend/examples/`
3. Open an issue on GitHub

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
- **v1.1.0** - Added chart visualization features
- **v1.2.0** - Enhanced AI integration and tag system

---

**Note**: Make sure to never commit your actual API keys to the repository. Always use environment variables for sensitive information.