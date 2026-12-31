BLOOD ?= blood
NPM ?= npm
PYTHON ?= python3
DOCS_DIR := docs
BIN := tinyblood
DEMO ?= esp8266_wifi_scanner
BENCH_ARGS ?=
LOCALE ?= $(if $(findstring zh,$(LANG)$(LC_ALL)),zh,en)
IS_ZH := $(if $(findstring zh,$(LOCALE)),1,0)

.DEFAULT_GOAL := help
.PHONY: help check test test-release lint verify build run studio demo demo-list bench bench-quick docs-install docs-dev docs-build docs-preview clean

ifeq ($(IS_ZH),1)
help:
	@echo "用法: make <目标>"
	@echo ""
	@echo "Blood:"
	@echo "  check          运行类型与所有权检查"
	@echo "  test           运行测试套件"
	@echo "  test-release   以优化模式运行测试"
	@echo "  lint           运行健全性、风格与死代码检查"
	@echo "  verify         依次执行 check、lint、test"
	@echo "  build          将 tinyblood.main 编译为 ./tinyblood"
	@echo "  run            交互式运行默认串口监视器（按 w 可启动网页门户）"
	@echo "  studio         启动纯 Blood 本地硬件分析与直刷网页门户 (127.0.0.1:4177)"
	@echo "  demo           运行指定开发板示例（默认 DEMO=$(DEMO)，可用 DEMO=<name> 切换）"
	@echo "  demo-list      列出 demo/ 目录下全部开发板示例名称"
	@echo "  bench          运行多语言性能基准套件"
	@echo "  bench-quick    以快速模式运行性能基准套件"
	@echo ""
	@echo "Docs:"
	@echo "  docs-install   安装文档依赖"
	@echo "  docs-dev       启动文档开发服务器"
	@echo "  docs-build     构建静态文档包"
	@echo "  docs-preview   预览已构建的文档包"
	@echo ""
	@echo "Cleanup:"
	@echo "  clean          清理构建产物"
	@echo ""
	@echo "当前语言: $(LOCALE)（使用 make help LOCALE=en 切换为英文）"
else
help:
	@echo "Usage: make <target>"
	@echo ""
	@echo "Blood:"
	@echo "  check          Typecheck and ownership checks"
	@echo "  test           Run the test suite"
	@echo "  test-release   Run tests with optimizations enabled"
	@echo "  lint           Run soundness, style, and dead-code lints"
	@echo "  verify         Run check, lint, and test"
	@echo "  build          Compile tinyblood.main to ./tinyblood"
	@echo "  run            Run interactive serial monitor (press w for web portal)"
	@echo "  studio         Launch pure-Blood localhost web portal (127.0.0.1:4177)"
	@echo "  demo           Run a board demo (default DEMO=$(DEMO), override with DEMO=<name>)"
	@echo "  demo-list      List all board demos under demo/"
	@echo "  bench          Run the multi-language benchmark suite"
	@echo "  bench-quick    Run the benchmark suite in quick mode"
	@echo ""
	@echo "Docs:"
	@echo "  docs-install   Install documentation dependencies"
	@echo "  docs-dev       Start the docs dev server"
	@echo "  docs-build     Build the static docs bundle"
	@echo "  docs-preview   Preview the built docs bundle"
	@echo ""
	@echo "Cleanup:"
	@echo "  clean          Remove build artifacts"
	@echo ""
	@echo "Locale: $(LOCALE) (run make help LOCALE=zh to switch to Chinese)"
endif

check:
	$(BLOOD) check

test:
	$(BLOOD) test

test-release:
	$(BLOOD) test --release

lint:
	$(BLOOD) lint

verify: check lint test

build:
	$(BLOOD) build tinyblood.main -o $(BIN)

run:
	$(BLOOD) run

studio:
	$(BLOOD) run -- studio --locale $(LOCALE)

demo:
	$(BLOOD) run tinyblood.demo.$(DEMO).main

demo-list:
	@for f in demo/*.blood; do basename "$$f" .blood; done | sort

bench:
	$(PYTHON) benchmark/run.py --locale $(LOCALE) $(BENCH_ARGS)

bench-quick:
	$(PYTHON) benchmark/run.py --quick --locale $(LOCALE) $(BENCH_ARGS)

docs-install:
	$(NPM) --prefix $(DOCS_DIR) ci

docs-dev:
	$(NPM) --prefix $(DOCS_DIR) run dev

docs-build:
	$(NPM) --prefix $(DOCS_DIR) run build

docs-preview:
	$(NPM) --prefix $(DOCS_DIR) run preview

clean:
	rm -f $(BIN)
	rm -rf $(DOCS_DIR)/dist
