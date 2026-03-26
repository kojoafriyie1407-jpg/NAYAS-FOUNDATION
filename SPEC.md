# Nayas Foundation Website Specification

## 1. Project Overview
- **Project Name**: Nayas Foundation Website
- **Type**: Multi-page charitable foundation website
- **Core Functionality**: A platform to help people with cardiovascular disorders, assist with debt payment, showcase projects, collect victim applications, and accept donations via MoMo
- **Target Users**: Donors, sponsors, and people seeking assistance for cardiovascular treatment

## 2. UI/UX Specification

### Layout Structure
- **Header**: Fixed navigation bar with logo and tab menu
- **Hero Section**: Full-width banner with foundation message
- **Content Sections**: Tab-based content areas
- **Footer**: Contact info, social links, copyright

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Visual Design

#### Color Palette
- **Primary**: #2D5A4A (Deep forest green)
- **Secondary**: #4A2D6B (Rich purple)
- **Tertiary**: #1E3A5F (Deep blue)
- **Accent**: #7B68EE (Medium slate blue)
- **Background Light**: #F0F4F3
- **Background Dark**: #1A2F2A
- **Text Primary**: #FFFFFF
- **Text Secondary**: #B8C9C4

#### Typography
- **Headings**: 'Playfair Display', serif
- **Body**: 'Poppins', sans-serif
- **Sizes**: H1: 3rem, H2: 2.5rem, H3: 1.8rem, Body: 1rem

#### Spacing System
- Section padding: 80px vertical
- Container max-width: 1200px
- Card padding: 30px
- Element margins: 20px

#### Visual Effects
- Gradient overlays on hero sections
- Card hover animations (scale, shadow)
- Smooth scroll transitions
- Subtle parallax on backgrounds

### Components

#### Navigation
- Logo (left)
- Tab menu (right): Home, Projects, Sign Up, Sponsor
- Active state: underline with accent color
- Mobile: hamburger menu

#### Home Tab
- Hero banner with tagline
- Mission statement section
- Stats counter (lives saved, amount raised, projects)
- Call to action buttons

#### Projects Tab
- Gallery grid with project cards
- Image, title, description for each project
- Filter buttons by category
- Lightbox for image viewing

#### Sign Up Tab
- Application form fields:
  - Full Name
  - Email
  - Phone
  - Date of Birth
  - Medical Condition Description
  - Amount Needed
  - Bank Account Details
  - Upload Medical Reports (file)
- Form validation
- Success message on submit

#### Sponsor Tab
- Donation info card
- MoMo number display (prominent)
- Bank details for wire transfers
- Donation amount presets
- Thank you message

## 3. Functionality Specification

### Core Features
1. **Tab Navigation**: Switch between sections without page reload
2. **Project Gallery**: Display projects in responsive grid with lightbox
3. **Application Form**: Collect victim information, store in database
4. **Donation System**: Display MoMo number and banking details
5. **Database Integration**: Store form submissions in SQL database

### User Interactions
- Click tab → smooth transition to section
- Hover project card → scale animation
- Submit form → validation → store data → show confirmation
- Click donate button → highlight payment details

### Data Handling
- Form data: POST request to PHP backend
- SQL database: nayas_foundation
- Tables: applicants, donations

### Edge Cases
- Empty form submission → show validation errors
- File upload too large → show error message
- Database connection failure → show friendly error

## 4. Acceptance Criteria

### Visual Checkpoints
- [ ] Header displays correctly with all tabs
- [ ] Color scheme matches greenish purple blue theme
- [ ] All tabs are functional and switch content
- [ ] Form validates all required fields
- [ ] Gallery displays images properly
- [ ] Mobile responsive layout works

### Functional Checkpoints
- [ ] Tab navigation works without page reload
- [ ] Form submits and stores data in database
- [ ] Gallery lightbox opens and closes
- [ ] All animations are smooth
- [ ] Page loads without console errors
