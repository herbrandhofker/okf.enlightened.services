.PHONY: build validate check deploy

build:
	python3 references/scripts/build_all.py

validate:
	python3 references/scripts/validate.py .

check:
	python3 references/scripts/check_site.py

deploy:
	./deploy-hetzner.sh
