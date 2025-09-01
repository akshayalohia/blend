/**
 * @param {Object} submenuInfo - submenu info for make template
 *   @param {Locale} locale - Translate text
 *   @param {Function} makeSvgIcon - svg icon generator
 * @returns {string}
 */
export default ({ locale }) => `
    <ul class="tui-image-editor-submenu-item">
        <li>
            <div class="tui-image-editor-button-set tie-ai-mode">
                <button type="button" class="tui-image-editor-button tie-ai-mode-point">
                    ${locale.localize('Point edit')}
                </button>
                <button type="button" class="tui-image-editor-button tie-ai-mode-global">
                    ${locale.localize('Global edit')}
                </button>
            </div>
        </li>
        <li>
            <div class="tui-image-editor-button-set tie-ai-presets">
                <button type="button" class="tui-image-editor-button tie-ai-preset" data-prompt="enhance lighting, boost contrast slightly">
                    ${locale.localize('Enhance lighting')}
                </button>
                <button type="button" class="tui-image-editor-button tie-ai-preset" data-prompt="cinematic teal and orange color grading">
                    ${locale.localize('Cinematic')}
                </button>
                <button type="button" class="tui-image-editor-button tie-ai-preset" data-prompt="vintage film look, faded colors">
                    ${locale.localize('Vintage')}
                </button>
                <button type="button" class="tui-image-editor-button tie-ai-preset" data-prompt="remove background to transparent">
                    ${locale.localize('Remove background')}
                </button>
                <button type="button" class="tui-image-editor-button tie-ai-preset" data-prompt="center subject, clean white background">
                    ${locale.localize('Product-on-white')}
                </button>
            </div>
        </li>
        <li class="tui-image-editor-newline">
            <label class="range">${locale.localize('AI Prompt')}</label>
            <textarea class="tie-ai-prompt" rows="3" placeholder="Describe the change you want (e.g., 'enhance lighting', 'remove blemishes', 'vintage look')"></textarea>
        </li>
        <li class="tui-image-editor-partition">
            <div></div>
        </li>
        <li class="tui-image-editor-button apply">
            <button type="button" class="tie-ai-apply tui-image-editor-button apply">
                ${locale.localize('Apply')}
            </button>
        </li>
        <li class="tui-image-editor-partition only-left-right">
            <div></div>
        </li>
        <li>
            <div class="tie-ai-status"></div>
        </li>
    </ul>`;
