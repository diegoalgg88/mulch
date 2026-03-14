# 📚 Domains Guide - Mulch

## Visión General

Mulch usa **dominios** para organizar conocimiento de expertise en áreas específicas del proyecto.

---

## 1. Estructura de un Dominio

Cada dominio tiene un archivo JSON en `.mulch/domains/<domain>.json`:

```json
{
  "name": "database",
  "description": "Database patterns, conventions, and decisions",
  "createdAt": "2026-03-14T10:00:00.000Z",
  "updatedAt": "2026-03-14T12:00:00.000Z",
  "recordCount": 5,
  "tags": ["backend", "persistence", "postgresql"]
}
```

---

## 2. Estructura de un Record

Cada registro se guarda en `.mulch/records/<domain>/<id>.json`:

```json
{
  "id": "20260314-001",
  "domain": "database",
  "type": "convention",
  "content": "Use connection pooling with HikariCP for PostgreSQL",
  "tags": ["database", "performance", "postgresql"],
  "createdAt": "2026-03-14T10:00:00.000Z",
  "updatedAt": "2026-03-14T10:00:00.000Z",
  "metadata": {
    "author": "developer",
    "source": "manual",
    "confidence": "high"
  }
}
```

---

## 3. Tipos de Registros

### **pattern** (Patrón)

Patrones de diseño recurrentes que se usan en el proyecto.

```bash
ml record database 'Use Repository pattern for data access' --type pattern
ml record api 'Use Factory pattern for service creation' --type pattern
```

---

### **convention** (Convención)

Convenciones de código, naming, estructura.

```bash
ml record database 'Use PascalCase for table names' --type convention
ml record api 'Use camelCase for JSON properties' --type convention
ml record testing 'Use describe/it structure for tests' --type convention
```

---

### **decision** (Decisión)

Decisiones de arquitectura con su justificación.

```bash
ml record database 'PostgreSQL is preferred over MySQL for JSON support' --type decision
ml record security 'Use JWT for stateless authentication' --type decision
```

---

### **lesson** (Lección)

Lecciones aprendidas de errores o problemas.

```bash
ml record database 'Avoid N+1 queries - use eager loading' --type lesson
ml record performance 'Cache expensive computations with Redis' --type lesson
```

---

## 4. Dominios Comunes por Proyecto

### **Backend Projects**

```bash
ml add database
ml add api-design
ml add security
ml add testing
ml add performance
ml add error-handling
ml add logging
ml add caching
```

---

### **Frontend Projects**

```bash
ml add components
ml add state-management
ml add styling
ml add accessibility
ml add routing
ml add forms
ml add api-client
```

---

### **Full-Stack Projects**

```bash
# Backend
ml add database
ml add api-design
ml add security

# Frontend
ml add components
ml add state-management

# DevOps
ml add deployment
ml add monitoring
```

---

## 5. Query y Búsqueda

### **Query por Dominio**

```bash
# Query simple
ml query database 'connection pooling'

# Query con tipo
ml query database 'pattern' --type pattern

# Query con tags
ml query database 'postgresql' --tags performance
```

---

### **Búsqueda Global**

```bash
# Búsqueda en todos los dominios
ml search 'rate limiting'

# Búsqueda en dominio específico
ml search 'authentication' --domain security

# Búsqueda con tipo
ml search 'pattern' --type pattern
```

---

## 6. Prime Generation

### **Generar Prime para Agentes**

```bash
# Prime para todos los dominios
ml prime

# Prime para dominios específicos
ml prime database security

# Prime con formato personalizado
ml prime --format json
```

---

### **Output de Prime (Markdown)**

```markdown
# Project Expertise

## Database

### Conventions
- Use connection pooling with HikariCP for PostgreSQL
- Use PascalCase for table names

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
```

---

## 7. Learn - Aprendizaje Automático

### **Analizar Cambios Git**

```bash
# Analizar últimos cambios
ml learn

# Output ejemplo:
Changed files:
- src/database/connection.ts
- src/database/repository.ts

Suggested domains:
- database (2 files)

Run 'ml record database <content>' to add expertise.
```

---

## 8. Validación y Sync

### **Validar Registros**

```bash
# Validar contra schemas
ml validate

# Output:
✓ All records are valid
✓ 15 records checked
```

---

### **Sync con Git**

```bash
# Stage + commit de cambios en .mulch/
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

## 9. Compact - Compresión de Registros

### **Analizar Candidatos**

```bash
# Ver registros candidatos para compactar
ml compact

# Output:
Candidates for compaction:
- database: 5 similar records (connection pooling)
- security: 3 similar records (rate limiting)
```

---

### **Aplicar Compactación**

```bash
# Compactar registros similares
ml compact --apply

# Output:
✓ Compacted 5 database records into 1
✓ Compacted 3 security records into 1
```

---

## 10. Outcomes - Seguimiento de Resultados

### **Agregar Outcome a Record**

```bash
# Agregar resultado de aplicar un record
ml outcome database 20260314-001 'Reduced query time by 50% with connection pooling'
```

---

## 11. Prune - Limpieza

### **Eliminar Registros Obsoletos**

```bash
# Ver candidatos para prune
ml prune

# Aplicar prune
ml prune --apply
```

---

## 12. Upgrade

### **Actualizar Mulch CLI**

```bash
# Verificar actualizaciones
ml upgrade

# Output:
✓ Mulch is up to date (v0.6.2)
```

---

## 13. Completions - Shell Autocomplete

### **Generar Shell Completions**

```bash
# Bash
ml completions bash > ~/.bash_completion.d/ml

# Zsh
ml completions zsh > ~/.zsh_completion.d/_ml

# Fish
ml completions fish > ~/.config/fish/completions/ml.fish
```

---

## Ejemplos de Uso Real

### **Proyecto: E-commerce API**

```bash
# Dominios
ml add database
ml add security
ml add api-design
ml add payments
ml add inventory

# Registros
ml record database 'Use read replicas for product catalog queries' --type pattern
ml record security 'Use OAuth2 for third-party integrations' --type decision
ml record api 'Use HATEOAS for product navigation' --type convention
ml record payments 'Use Stripe for credit card processing' --type decision
ml record inventory 'Use optimistic locking for stock updates' --type pattern
```

---

### **Proyecto: Dashboard React**

```bash
# Dominios
ml add components
ml add state-management
ml add api-client
ml add styling
ml add accessibility

# Registros
ml record components 'Use compound component pattern for complex UI' --type pattern
ml record state 'Use Zustand for global state' --type decision
ml record api 'Use React Query for server state' --type decision
ml record styling 'Use Tailwind CSS for utility-first styling' --type convention
ml record accessibility 'Use semantic HTML elements' --type convention
```

---

## Troubleshooting

### **Error: `Domain already exists`**

```bash
# Verificar dominios existentes
ml status

# Usar nombre diferente o eliminar existente
ml delete-domain <domain>
```

---

### **Error: `Record not found`**

```bash
# Listar records en dominio
ml query <domain> ''

# Verificar ID correcto
ml status
```

---

### **Error: `Invalid JSON in record`**

```bash
# Validar registros
ml validate

# Editar registro manualmente
# .mulch/records/<domain>/<id>.json
```

---

**Última actualización:** 2026-03-14
