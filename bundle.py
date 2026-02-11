#!/usr/bin/env python3
"""
Prompt-Lab 组件打包工具
自动将所有 JSX 组件内联到 HTML 中，解决 Babel standalone 不支持外部文件的问题
"""
import os
import re
import html

# 组件文件列表（按加载顺序）
COMPONENTS = [
    'utils/api.js',
    'components/PromptEditor.js',
    'components/AIChatOptimizer.js',
    'components/ModelConfig.js',
    'components/ComparePanel.js',
    'components/ArticleManager.js',
    'components/FinalPreview.js',
    'app.js'
]

def escape_script(content):
    """转义 script 标签内的内容"""
    return content.replace('</script>', '<\\/script>')

def build_html():
    """构建内联所有组件的 HTML"""
    # 读取原始 HTML 模板
    with open('index.html', 'r', encoding='utf-8') as f:
        html_content = f.read()

    # 提取 head 部分和 body 开始标签之间的内容
    head_match = re.search(r'(<head>.*?</head>)', html_content, re.DOTALL)
    body_start_match = re.search(r'<body>', html_content)

    if not head_match or not body_start_match:
        print("[ERROR] Cannot parse HTML structure")
        return False

    # 收集所有组件内容
    inline_scripts = []

    for component_path in COMPONENTS:
        full_path = os.path.join(os.path.dirname(__file__), component_path)
        if not os.path.exists(full_path):
            print(f"[WARN] Component file not found: {component_path}")
            continue

        with open(full_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # 转义内容，避免 </script> 标签问题
        escaped_content = escape_script(content)
        inline_scripts.append(f'''
    <!-- {component_path} -->
    <script type="text/babel">
{escaped_content}
    </script>''')

    # 构建新的 HTML
    all_scripts = '\n'.join(inline_scripts)

    # 升级 Babel 到 7.x 以支持可选链 ?.
    html_content = html_content.replace(
        'https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/6.26.0/babel.min.js',
        'https://unpkg.com/@babel/standalone/babel.min.js'
    )

    # 替换原有的 script 标签部分
    # 查找 <div id="root"></div> 之后的 script 标签
    root_idx = html_content.find('<div id="root"></div>')
    body_idx = html_content.find('</body>', root_idx)

    if root_idx == -1 or body_idx == -1:
        print("[ERROR] Cannot find root or body tag")
        return False

    # 构建新 HTML: 保留 head 到 root 部分，插入内联脚本，然后是 body 结束标签
    new_html = (
        html_content[:root_idx + len('<div id="root"></div>')] +
        all_scripts +
        '\n' +
        html_content[body_idx:]
    )

    # 写入新文件
    output_file = 'index.html'
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(new_html)

    print(f"[OK] Build successful! Generated: {output_file}")
    print(f"     Included {len(COMPONENTS)} component files")
    return True

if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    build_html()
