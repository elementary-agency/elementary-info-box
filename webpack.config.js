const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const path = require('path');

module.exports = {
    ...defaultConfig,
    entry: {
        ...(typeof defaultConfig.entry === 'function'
            ? defaultConfig.entry()
            : defaultConfig.entry),
        'info-box-grid/view': path.resolve(
            process.cwd(),
            'src/info-box-grid/view.js'
        ),
    },
};