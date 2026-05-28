# ADL Recruiting Platform

Full-stack recruitment automation platform designed to streamline hiring workflows for HR teams and candidates.

This project was developed as a university graduation thesis and focuses on automating candidate screening, technical assignments, review workflows, and internal recruitment communication.

## Overview

The platform helps manage the recruitment pipeline from vacancy creation to candidate evaluation.

Main features:

* vacancy creation and management
* candidate registration and profile management
* assigning test tasks to candidates
* submitting and reviewing completed assignments
* recruiter/admin workflow management
* role-based authentication and authorization
* Telegram integration for notifications and communication
* recruitment analytics and statistics

The goal of the system is to reduce manual HR work and centralize recruitment processes in a single platform.

---

## Architecture

The project consists of several parts:

### Backend

REST API built with Spring Boot.

Responsibilities:

* authentication and authorization
* business logic
* candidate management
* vacancy management
* task assignment workflow
* review processing
* Telegram webhook integration
* database migrations

### Frontend

SPA built with Vue.

Responsibilities:

* admin dashboard
* recruiter workflow
* candidate interface
* task submission UI
* statistics and reporting

### Database

PostgreSQL stores:

* users
* vacancies
* candidates
* assignments
* reviews
* application metadata

---

## Tech Stack

### Backend

* Java 21
* Spring Boot 3
* Spring Security
* Spring Data JPA
* PostgreSQL
* Flyway
* Maven

### Frontend

* Vue 3
* TypeScript
* Pinia
* Element Plus
* Vite

### Infrastructure

* Docker
* Docker Compose

### Integrations

* Telegram Bot API / webhook

---

## Key Features

### Recruitment workflow automation

Automates the hiring process:

* create vacancy
* register candidate
* assign technical task
* collect submission
* review candidate results
* move through recruitment stages

### Role-based access

Different access levels for:

* administrators
* recruiters
* candidates

### Telegram notifications

Supports sending updates and handling communication through Telegram.

### Dashboard and analytics

Provides insights into:

* active vacancies
* candidates in pipeline
* assignment status
* recruitment statistics

---

## Running Locally

Clone repository:

```bash
git clone git@github.com:hareCat/adl-recruiting-platform.git
cd adl-recruiting-platform
```

Start infrastructure:

```bash
docker compose up -d
```

Run backend:

```bash
./mvnw spring-boot:run
```

Run frontend:

```bash
npm install
npm run dev
```

---

## Project Purpose

This platform was created as a graduation thesis project based on a real HR automation use case.

The project demonstrates practical experience with:

* backend development with Spring Boot
* REST API design
* authentication and authorization
* relational database design
* frontend development with Vue and TypeScript
* external API integration
* Docker-based local development
* full-stack application architecture
