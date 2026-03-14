# 🛠️ Mulch Configuration Guide

## Visión General

Mulch usa archivos de configuración YAML y JSON para gestionar el conocimiento de expertise del proyecto.

---

## 1. Archivos de Configuración

### **.mulch/config.yaml**

Configuración principal del proyecto.

```yaml
project:
  name: my-project
  root: .

domains:
  - database
  - security
  - api-design

records:
  defaultType: convention
  defaultTags: []

prime:
  format: markdown
  groupByType: true
```

---

### **.mulch/domains/<domain>.json**

Metadatos de cada dominio.

```json
{
  "name": "database",
  "description": "Database patterns and conventions",
  "createdAt": "2026-03-14T10:00:00.000Z",
  "updatedAt": "2026-03-14T12:00:00.000Z",
  "recordCount": 5,
  "tags": ["backend", "persistence"]
}
```

---

### **.mulch/records/<domain>/<id>.json**

Registros individuales de expertise.

```json
{
  "id": "20260314-001",
  "domain": "database",
  "type": "convention",
  "content": "Use connection pooling with HikariCP for PostgreSQL",
  "tags": ["database", "performance", "postgresql"],
  "createdAt": "2026-03-14T10:00:00.000Z",
  "metadata": {
    "author": "developer",
    "source": "manual",
    "confidence": "high"
  }
}
```

---

## 2. Configuración del Proyecto

### **project**

```yaml
project:
  name: my-project      # Nombre del proyecto
  root: .               # Directorio root (relative o absoluto)
```

---

### **domains**

Lista de dominios activos en el proyecto.

```yaml
domains:
  - database
  - security
  - api-design
  - testing
  - performance
  - caching
  - error-handling
```

**Agregar dominios vía CLI:**
```bash
ml add database
ml add security
```

---

### **records**

Configuración de registros nuevos.

```yaml
records:
  defaultType: convention    # pattern, convention, decision, lesson
  defaultTags: []            # Tags por defecto
  autoTimestamp: true        # Auto-agregar timestamp
```

---

### **prime**

Configuración de generación de prime.

```yaml
prime:
  format: markdown           # markdown, json, text
  includeIds: false          # Incluir IDs de records
  includeMetadata: false     # Incluir metadata (author, source)
  groupByType: true          # Agrupar por tipo
```

---

### **git**

Configuración de integración con git.

```yaml
git:
  autoSync: false            # Auto-commit en cambios
  commitPrefix: "Mulch:"     # Prefijo para commits
  syncBranch: main           # Branch para sync
```

---

### **validation**

Configuración de validación.

```yaml
validation:
  strict: true               # Validación estricta
  requireTags: false         # Requerir tags
  requireType: true          # Requerir tipo
  maxContentLength: 500      # Máximo largo de contenido
```

---

### **compact**

Configuración de compactación.

```yaml
compact:
  autoSuggest: true          # Sugerir compactación
  minSimilarRecords: 3       # Mínimo records similares
  similarityThreshold: 0.7   # Threshold de similitud
```

---

## 3. Configuración por Tipo de Proyecto

### **Backend API**

```yaml
domains:
  - database
  - api-design
  - security
  - caching
  - error-handling
  - logging
  - performance

records:
  defaultType: convention

prime:
  format: markdown
  groupByType: true
```

---

### **Frontend React**

```yaml
domains:
  - components
  - state-management
  - styling
  - accessibility
  - routing
  - forms
  - api-client

records:
  defaultType: pattern

prime:
  format: markdown
  groupByType: true
```

---

### **Full-Stack**

```yaml
domains:
  # Backend
  - database
  - api-design
  - security
  
  # Frontend
  - components
  - state-management
  
  # DevOps
  - deployment
  - monitoring

records:
  defaultType: convention

prime:
  format: markdown
  groupByType: true
```

---

## 4. Ejemplos de Configuración

### **Configuración Mínima**

```yaml
project:
  name: my-project

domains:
  - database
```

---

### **Configuración Completa**

```yaml
project:
  name: e-commerce-api
  root: .

domains:
  - database
  - security
  - api-design
  - payments
  - inventory
  - caching
  - logging

records:
  defaultType: convention
  defaultTags:
    - backend
    - ecommerce
  autoTimestamp: true

prime:
  format: markdown
  includeIds: false
  includeMetadata: false
  groupByType: true

git:
  autoSync: true
  commitPrefix: "Mulch:"
  syncBranch: main

validation:
  strict: true
  requireTags: false
  requireType: true
  maxContentLength: 500

compact:
  autoSuggest: true
  minSimilarRecords: 3
  similarityThreshold: 0.7
```

---

## 5. Prime Output Examples

### **Markdown Format (groupByType: true)**

```markdown
# Project Expertise: e-commerce-api

## Database

### Conventions
- Use connection pooling with HikariCP for PostgreSQL
- Use read replicas for product catalog queries

### Patterns
- Use Repository pattern for data access
- Use Unit of Work for transactions

### Decisions
- PostgreSQL is preferred over MySQL for JSON support

## Security

### Conventions
- Implement rate limiting with Redis for auth endpoints
- Use bcrypt for password hashing

### Decisions
- JWT tokens expire in 15 minutes
- Use OAuth2 for third-party integrations
```

---

### **JSON Format**

```json
{
  "project": "e-commerce-api",
  "generatedAt": "2026-03-14T14:00:00.000Z",
  "domains": {
    "database": {
      "conventions": [
        "Use connection pooling with HikariCP for PostgreSQL",
        "Use read replicas for product catalog queries"
      ],
      "patterns": [
        "Use Repository pattern for data access"
      ],
      "decisions": [
        "PostgreSQL is preferred over MySQL for JSON support"
      ]
    },
    "security": {
      "conventions": [
        "Implement rate limiting with Redis for auth endpoints"
      ],
      "decisions": [
        "JWT tokens expire in 15 minutes"
      ]
    }
  }
}
```

---

## 6. Validación de Records

### **Schema de Validación**

```json
{
  "type": "object",
  "required": ["id", "domain", "type", "content", "createdAt"],
  "properties": {
    "id": { "type": "string", "pattern": "^\\d{8}-\\d{3}$" },
    "domain": { "type": "string" },
    "type": { "type": "string", "enum": ["pattern", "convention", "decision", "lesson"] },
    "content": { "type": "string", "maxLength": 500 },
    "tags": { "type": "array", "items": { "type": "string" } },
    "createdAt": { "type": "string", "format": "date-time" },
    "updatedAt": { "type": "string", "format": "date-time" },
    "metadata": {
      "type": "object",
      "properties": {
        "author": { "type": "string" },
        "source": { "type": "string" },
        "confidence": { "type": "string", "enum": ["low", "medium", "high"] }
      }
    }
  }
}
```

---

### **Ejecutar Validación**

```bash
# Validar todos los records
ml validate

# Output:
✓ All records are valid
✓ 15 records checked
✓ 0 errors found
```

---

## 7. Sync con Git

### **Configurar Auto-Sync**

```yaml
git:
  autoSync: true
  commitPrefix: "Mulch:"
```

---

### **Ejecutar Sync Manual**

```bash
# Stage + commit
ml sync

# Output:
✓ Staged 3 files
✓ Committed: "Mulch: Add database expertise records"
```

---

### **Ver Diferencias**

```bash
# Ver cambios desde último commit
ml diff

# Ver cambios desde HEAD~1
ml diff HEAD~1

# Ver cambios en dominio específico
ml diff --domain database
```

---

## 8. Compactación de Records

### **Ver Candidatos**

```bash
ml compact

# Output:
Candidates for compaction:
- database: 5 similar records (connection pooling)
  Similarity: 0.85
  Suggested action: Merge into single record

- security: 3 similar records (rate limiting)
  Similarity: 0.72
  Suggested action: Merge into single record
```

---

### **Aplicar Compactación**

```bash
# Aplicar compactación
ml compact --apply

# Output:
✓ Compacted 5 database records into 1
✓ Compacted 3 security records into 1
✓ 8 records removed
```

---

## 9. Troubleshooting

### **Error: `Invalid config.yaml`**

```bash
# Validar YAML
node -e "require('js-yaml').load(require('fs').readFileSync('.mulch/config.yaml'))"

# Verificar sintaxis
cat .mulch/config.yaml
```

---

### **Error: `Domain not found in config`**

```bash
# Agregar dominio al config
# Editar .mulch/config.yaml
domains:
  - database
  - security
  - new-domain

# O agregar vía CLI
ml add new-domain
```

---

### **Error: `Record validation failed`**

```bash
# Ver records inválidos
ml validate --verbose

# Editar manualmente
# .mulch/records/<domain>/<id>.json
```

---

**Última actualización:** 2026-03-14
