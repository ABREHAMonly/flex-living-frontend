#!/bin/bash
# setup.sh

echo "🚀 Setting up Flex Living Reviews Dashboard..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Install shadcn/ui
echo "🎨 Setting up shadcn/ui..."
npx shadcn-ui@latest init -y

# Install components
echo "🔧 Installing shadcn/ui components..."
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add input
npx shadcn-ui@latest add label
npx shadcn-ui@latest add select
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add avatar
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add table
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add skeleton
npx shadcn-ui@latest add progress
npx shadcn-ui@latest add checkbox

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p src/{components/{ui,dashboard,reviews,google,layout},pages,hooks,lib,api,utils,types}


npm install recharts react-hot-toast @tanstack/react-query

# Copy environment files
echo "⚙️ Setting up environment..."
cp .env.example .env

echo "✅ Setup complete! Next steps:"
echo "1. Update .env with your API URL"
echo "2. Run: npm run dev"
echo "3. Visit: http://localhost:5173"