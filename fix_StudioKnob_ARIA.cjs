const fs = require('fs');
let code = fs.readFileSync('src/components/StudioKnob.tsx', 'utf8');

code = code.replace("key={opt.value}\n              onClick={() => handleOptionClick(i)}", "key={opt.value}\n              aria-label={opt.label}\n              onClick={() => handleOptionClick(i)}");

// also the knob itself should probably have an aria-label or role since it's a slider
code = code.replace("className={`w-12 h-12 rounded-full cursor-ns-resize", "role=\"slider\"\n          aria-valuemin={0}\n          aria-valuemax={options.length - 1}\n          aria-valuenow={currentIndex}\n          aria-valuetext={options[currentIndex].label}\n          aria-label={label}\n          tabIndex={0}\n          onKeyDown={(e) => {\n            if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {\n              e.preventDefault();\n              if (currentIndex < options.length - 1) onChange(options[currentIndex + 1].value);\n            } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {\n              e.preventDefault();\n              if (currentIndex > 0) onChange(options[currentIndex - 1].value);\n            }\n          }}\n          className={`w-12 h-12 rounded-full cursor-ns-resize");

fs.writeFileSync('src/components/StudioKnob.tsx', code);
