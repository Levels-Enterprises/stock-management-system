# Everyday commands. Each one is what CI runs.
.PHONY: help install lint test audit security check dev

help:      ## List the commands
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | sed 's/:.*## /\t/'

install:   ## Install ESLint and the git hooks
	npm ci
	pre-commit install

lint:      ## ESLint over the site and tests
	npm run lint

test:      ## The offline tests for the business rules
	npm test

audit:     ## Known vulnerabilities in dependencies
	npm run audit

security: audit  ## Dependency audit and a secret scan of the full history
	gitleaks git --redact --no-banner .

check: lint test security  ## Everything a pull request must pass

dev:       ## Serve the site on http://localhost:8000
	python3 -m http.server 8000 -d site
