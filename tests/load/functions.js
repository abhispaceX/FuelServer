module.exports = {
    randomParamName: function() {
      const name = 'loadParam_' + _Date.now() + '_' + Math.random();
      console.log(name);
      return name;
    }
  };