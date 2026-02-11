function AIChatOptimizer(props) {
  var currentPrompt = props.currentPrompt || '';
  var onApplySuggestion = props.onApplySuggestion || function() {};
  var llmModel = props.llmModel || 'default';

  try {
    var _messagesState = React.useState([
      { role: 'ai', content: '你好！我是智能导演助手。当前使用 [' + llmModel + '] 为您服务。' }
    ]);
    var messages = _messagesState[0];
    var setMessages = _messagesState[1];

    var _inputState = React.useState('');
    var input = _inputState[0];
    var setInput = _inputState[1];

    var _thinkingState = React.useState(false);
    var isThinking = _thinkingState[0];
    var setIsThinking = _thinkingState[1];

    var chatEndRef = React.useRef(null);

    React.useEffect(function() {
      if (chatEndRef && chatEndRef.current) {
        chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, [messages]);

    var handleSend = async function() {
      if (!input.trim() || isThinking) return;

      var userMsg = input.trim();

      var newMessages = messages.slice();
      newMessages.push({ role: 'user', content: userMsg });
      setMessages(newMessages);

      setInput('');
      setIsThinking(true);

      try {
        var systemPrompt = '你是AI短视频分镜导演。当前使用 ' + llmModel + '。当前Prompt: ' + currentPrompt + '。用户意见: ' + userMsg + '。输出JSON: {"suggestion": "...", "newPrompt": "..."}';

        var response = await window.invokeAIAgent(systemPrompt, "基于反馈给出优化建议");
        var data = window.extractJson(response);

        if (!data || !data.newPrompt) {
            throw new Error("无法解析优化建议");
        }

        var aiMessages = messages.slice();
        aiMessages.push({
          role: 'ai',
          content: '已通过 ' + llmModel + ' 完成逻辑演进：\n\n' + data.suggestion + '\n\n正在为您自动部署新版本...'
        });
        setMessages(aiMessages);

        setTimeout(function() {
          onApplySuggestion(data.newPrompt, data.suggestion);
        }, 1000);

      } catch (error) {
        var errorMessages = messages.slice();
        errorMessages.push({ role: 'ai', content: '实验室波动，引擎暂时无法响应，请重试。' });
        setMessages(errorMessages);
      } finally {
        setIsThinking(false);
      }
    };

    var messageNodes = messages.map(function(msg, i) {
      var isUser = msg.role === 'user';
      return React.createElement('div', {
        key: i,
        className: 'flex gap-2.5 ' + (isUser ? 'flex-row-reverse' : '')
      }, [
        React.createElement('div', {
          className: 'w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-lg ' + (isUser ? 'bg-purple-600/20 text-purple-400 border border-purple-500/20' : 'bg-blue-600 text-white')
        }),
        React.createElement('div', {
          className: isUser ? 'chat-bubble-user' : 'chat-bubble-ai whitespace-pre-wrap'
        }, msg.content)
      ]);
    });

    var thinkingNode = null;
    if (isThinking) {
      thinkingNode = React.createElement('div', { className: 'flex gap-2.5' }, [
        React.createElement('div', {
          className: 'w-7 h-7 rounded-full bg-purple-600/20 text-purple-400 flex items-center justify-center shrink-0'
        }, [
          React.createElement('div', { className: 'icon-loader animate-spin text-xs' })
        ]),
        React.createElement('div', { className: 'chat-bubble-ai flex gap-1.5 items-center px-4 py-2' }, [
          React.createElement('div', { className: 'w-1 h-1 bg-slate-400 rounded-full' }),
          React.createElement('div', { className: 'w-1 h-1 bg-slate-400 rounded-full' }),
          React.createElement('div', { className: 'w-1 h-1 bg-slate-400 rounded-full' })
        ])
      ]);
    }

    return React.createElement('div', {
      className: 'glass-panel h-full flex flex-col bg-slate-900/60',
      'data-name': 'ai-chat-optimizer',
      'data-file': 'components/AIChatOptimizer.js'
    }, [
      React.createElement('div', {
        className: 'px-3 py-2 border-b border-slate-800 flex items-center justify-between bg-slate-950/40'
      }, [
        React.createElement('div', { className: 'flex items-center gap-2' }, [
          React.createElement('div', { className: 'icon-sparkles text-purple-400 text-sm' }),
          React.createElement('span', {
            className: 'text-[11px] font-bold text-slate-300'
          }, '优化助手 ' + llmModel)
        ])
      ]),
      React.createElement('div', {
        className: 'flex-1 overflow-y-auto p-3 flex flex-col gap-4 custom-scrollbar'
      }, [
        messageNodes,
        thinkingNode,
        React.createElement('div', { ref: chatEndRef })
      ]),
      React.createElement('div', {
        className: 'p-3 border-t border-slate-800 bg-slate-950/80'
      }, [
        React.createElement('div', { className: 'relative' }, [
          React.createElement('input', {
            type: 'text',
            placeholder: '描述修改需求...',
            className: 'w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-4 pr-12 text-xs text-slate-300',
            value: input,
            onChange: function(e) { setInput(e.target.value); },
            onKeyDown: function(e) { if (e.key === 'Enter') handleSend(); }
          }),
          React.createElement('button', {
            onClick: handleSend,
            className: 'absolute right-2 top-2 p-1.5 text-blue-500',
            disabled: !input.trim() || isThinking
          }, [
            React.createElement('div', { className: 'icon-send text-sm' })
          ])
        ])
      ])
    ]);
  } catch (error) {
    console.error('AIChatOptimizer error:', error);
    return null;
  }
}